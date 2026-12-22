<?php

namespace App\Http\Controllers;

use App\Enums\Lifetime;
use App\Http\Requests\StoreSecretRequest;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SecretController
{
    public function store(StoreSecretRequest $request): JsonResponse
    {
        $id = Str::random(22); // 62 possible characters, so 131 random bits: impossible to guess.
        $expiresAt = Lifetime::from($request->string('expires_in')->value())->expiresAt();

        DB::table('secrets')->insert([
            'id' => $id,
            'ciphertext' => $request->validated('ciphertext'),
            'iv' => $request->validated('iv'),
            'created_at' => now(),
            'expires_at' => $expiresAt,
            'views_left' => $request->validated('views'),
        ]);

        return response()->json(['id' => $id, 'expires_at' => $expiresAt?->toIso8601ZuluString()], 201);
    }

    public function show(string $id): Response
    {
        // Only a look: loading the page must never use up a view.
        $available = DB::table('secrets')
            ->where('id', $id)
            ->where(fn (Builder $query) => $query->whereNull('expires_at')->orWhere('expires_at', '>', now()))
            ->exists();

        return $available
            ? response()->view('secret')
            : response()->view('secret-gone', status: 404);
    }

    public function open(string $id): JsonResponse
    {
        $secret = DB::transaction(function () use ($id) {
            $now = now();

            // Checking, counting and reading are one statement, and the database runs those one after
            // the other. Of several visitors at the same moment, each one therefore finds the number that
            // the one before left behind, and at 0 nobody gets the secret any more.
            // It changes data, so it has to run on the write connection.
            $secret = DB::selectOne(
                'update secrets set views_left = views_left - 1
                where id = ? and views_left > 0 and (expires_at is null or expires_at > ?)
                returning ciphertext, iv, views_left',
                [$id, $now],
                useReadPdo: false,
            );

            DB::table('secrets')
                ->where('id', $id)
                ->where(fn (Builder $query) => $query->where('views_left', 0)->orWhere('expires_at', '<=', $now))
                ->delete();

            return $secret;
        });

        // The same answer for a used link, an expired one and one that never existed.
        // Outside the transaction, because an error inside it would undo the deletion.
        abort_if($secret === null, 404);

        return response()->json($secret);
    }
}
