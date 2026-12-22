<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

// Every server test runs against the full app, with a fresh, empty database.
// The tests read Dutch, so they ask for Dutch, as a Dutch browser would.
pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->beforeEach(fn () => $this->withHeader('Accept-Language', 'nl-NL'))
    ->in('Feature');

/** What a well-behaved browser sends. The server can't read it, so any base64url text will do. */
function locked(array $changes = []): array
{
    return [
        'ciphertext' => str_repeat('Zm9v-_Fy', 2503), // 20,024 characters, the only size there is.
        'iv' => 'abcDEF012345-_xy',
        'expires_in' => '1d',
        'views' => 1,
        ...$changes,
    ];
}

/** The part of a request that is the secret itself. */
function lockedSecret(): array
{
    return Arr::only(locked(), ['ciphertext', 'iv']);
}

/** Puts a secret straight into the database, and returns its ID. */
function storeSecret(array $changes = []): string
{
    $id = $changes['id'] ?? Str::random(22);

    DB::table('secrets')->insert(['id' => $id, ...lockedSecret(), 'views_left' => 1, 'created_at' => now(), ...$changes]);

    return $id;
}

/** Everything someone can learn from an answer, apart from the time it was given. */
function answer(TestResponse $response): array
{
    return [
        'status' => $response->getStatusCode(),
        'body' => $response->getContent(),
        'headers' => collect($response->headers->all())->except('date')->sortKeys()->all(),
    ];
}

/** Runs the test against a real database file, because the usual one only exists in memory. */
function withDatabaseFile(Closure $test): void
{
    $directory = sys_get_temp_dir().'/scrt-test-'.Str::random(12);
    $file = $directory.'/secrets.sqlite';
    File::makeDirectory($directory);
    File::put($file, '');

    $usual = DB::getDefaultConnection();
    config(['database.connections.file' => [...config('database.connections.sqlite'), 'database' => $file]]);
    DB::setDefaultConnection('file');

    try {
        Artisan::call('migrate', ['--force' => true]);
        $test($file);
    } finally {
        DB::setDefaultConnection($usual);
        DB::purge('file');
        File::deleteDirectory($directory);
    }
}

/**
 * Lets several people press the button for one secret at the same moment, each in a process of their
 * own, and returns what each of them got: the status, a new line and the body.
 */
function pressAtOnce(string $file, string $id, int $people): array
{
    $gate = dirname($file).'/gate';
    $closed = fopen($gate, 'c');
    flock($closed, LOCK_EX);

    $environment = [
        ...getenv(),
        'APP_ENV' => 'testing',
        'APP_DEBUG' => 'true', // So that a failure says why.
        'APP_KEY' => config('app.key'),
        'CACHE_STORE' => 'array',
        'LOG_CHANNEL' => 'null',
        'DB_CONNECTION' => 'sqlite',
        'DB_DATABASE' => $file,
    ];

    $processes = [];
    foreach (range(1, $people) as $person) {
        $process = proc_open(
            [PHP_BINARY, __DIR__.'/Feature/Support/open-secret.php', $id, $gate],
            [1 => ['pipe', 'w'], 2 => ['redirect', 1]],
            $pipes,
            env_vars: $environment,
        );
        $processes[] = [$process, $pipes[1]];
    }

    foreach ($processes as [, $output]) {
        expect(fgets($output))->toBe("ready\n");
    }

    // While we hold the database's write lock, everyone can read but nobody can change anything. A
    // version that first looks and then writes therefore lets everyone look before the first write.
    $database = new PDO("sqlite:$file");
    $database->exec('begin immediate');
    flock($closed, LOCK_UN);
    usleep(1_500_000);
    $database->exec('commit');

    $answers = [];
    foreach ($processes as [$process, $output]) {
        $answers[] = stream_get_contents($output);
        proc_close($process);
    }
    fclose($closed);

    return $answers;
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
