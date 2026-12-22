<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * A secret is stored encrypted. The key is never sent to the server, so nothing in this table is readable.
     */
    public function up(): void
    {
        Schema::create('secrets', function (Blueprint $table) {
            $table->string('id')->primary();           // Random, so links can't be guessed.
            $table->text('ciphertext');                // The encrypted secret.
            $table->string('iv');                      // Random value that decryption needs. Not a secret.
            $table->timestamp('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('secrets');
    }
};
