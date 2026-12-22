<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Adding a column has to be a deliberate choice: it means storing something new about a secret.
it('stores nothing about a secret beyond what is needed to deliver it', function () {
    expect(Schema::getColumnListing('secrets'))
        ->toEqualCanonicalizing(['id', 'ciphertext', 'iv', 'created_at', 'expires_at', 'views_left']);
});

it('has no tables that hold data about visitors', function () {
    expect(Schema::hasTable('users'))->toBeFalse()
        ->and(Schema::hasTable('sessions'))->toBeFalse();
});

it('overwrites deleted data instead of leaving it in the database file', function () {
    expect(DB::scalar('pragma secure_delete'))->toBe(1);
});
