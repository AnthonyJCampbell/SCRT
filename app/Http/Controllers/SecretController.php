<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSecretRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SecretController
{
    public function store(StoreSecretRequest $request): JsonResponse
    {
        $id = Str::random(22); // 62 possible characters, so 131 random bits: impossible to guess.

        DB::table('secrets')->insert([
            'id' => $id,
            'ciphertext' => $request->validated('ciphertext'),
            'iv' => $request->validated('iv'),
            'created_at' => now(),
        ]);

        return response()->json(['id' => $id], 201);
    }

    public function show(string $id): Response
    {
        // Only a look: loading the page must never use up the secret.
        if (DB::table('secrets')->where('id', $id)->exists()) {
            return response()->view('secret');
        }

        return response()->view('secret-gone', status: 404);
    }

    public function open(string $id): JsonResponse
    {
        // Reading and deleting in one statement, so that two visitors can never both get the secret.
        // It changes data, so it has to run on the write connection.
        $secret = DB::selectOne('delete from secrets where id = ? returning ciphertext, iv', [$id], useReadPdo: false);

        // The same answer for a used link and one that never existed.
        abort_if($secret === null, 404);

        return response()->json($secret);
    }
}
