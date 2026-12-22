<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSecretRequest;
use Illuminate\Http\JsonResponse;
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
}
