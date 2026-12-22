<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Facades\Log;
use Tests\TestCase;

// Every server test runs against the full app, with a fresh, empty database.
pest()->extend(TestCase::class)->use(RefreshDatabase::class)->in('Feature');

/** What a well-behaved browser sends. The server can't read it, so any base64url text will do. */
function locked(array $changes = []): array
{
    return [
        'ciphertext' => str_repeat('Zm9v-_Fy', 2503), // 20,024 characters, the only size there is.
        'iv' => 'abcDEF012345-_xy',
        ...$changes,
    ];
}

/** Collects everything the app writes to its log from now on. */
function recordLog(): ArrayObject
{
    $log = new ArrayObject;

    Log::listen(fn (MessageLogged $entry) => $log->append(
        $entry->message.' '.json_encode($entry->context).' '.($entry->context['exception'] ?? '')
    ));

    return $log;
}

function expectNotLogged(ArrayObject $log, array $values): void
{
    $everything = implode("\n", $log->getArrayCopy());

    foreach ($values as $value) {
        expect($everything)->not->toContain($value);
    }
}
