<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;

/** Puts a secret straight into the database, and returns its ID. */
function storeSecret(array $changes = []): string
{
    $id = $changes['id'] ?? Str::random(22);

    DB::table('secrets')->insert(['id' => $id, ...locked(), 'created_at' => now(), ...$changes]);

    return $id;
}

/** IDs that no secret has, some of them oddly shaped. */
function unknownIds(): array
{
    return [
        'never existed' => Str::random(22),
        'short' => 'abc',
        'one too long' => Str::random(23),
        'very long' => str_repeat('a', 500),
        'with other characters' => 'not.an-id_at~all',
        'with SQL in it' => '%27%20OR%201=1--',
        'with a zero byte' => '%00',
    ];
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

it('2.1 shows the page with the button, without the secret or its ID', function () {
    $id = storeSecret();

    $page = $this->get("/s/$id")->assertOk()->assertSee('Toon geheim');

    expect($page->getContent())
        ->not->toContain(substr(locked()['ciphertext'], 0, 40))
        ->not->toContain(locked()['iv'])
        ->not->toContain($id)
        ->and($page->headers->get('Cache-Control'))->toContain('no-store')
        ->and($page->headers->get('Content-Security-Policy'))->toContain("default-src 'none'");
});

it('2.1 only looks whether the secret exists to show the page', function () {
    $id = storeSecret();
    DB::enableQueryLog();

    $this->get("/s/$id")->assertOk();

    expect(DB::getQueryLog())->toHaveCount(1)
        ->and(DB::getQueryLog()[0]['query'])->toStartWith('select exists');
});

it('3.6 deletes nothing when the page is only loaded, however often', function () {
    $id = storeSecret();

    foreach (range(1, 10) as $time) {
        $this->get("/s/$id")->assertOk();
        $this->head("/s/$id")->assertOk();
    }

    $this->assertDatabaseHas('secrets', ['id' => $id]);
    $this->postJson("/s/$id")->assertOk();
});

it('3.1 hands over the locked secret and its IV, and deletes that record only', function () {
    $mine = ['ciphertext' => str_repeat('B', 20024), 'iv' => 'ZYXwvu987654-_ab'];
    $id = storeSecret($mine);
    $other = storeSecret();

    $this->postJson("/s/$id")->assertOk()->assertExactJson($mine);

    expect(DB::table('secrets')->pluck('id')->all())->toBe([$other]);
});

it('3.1 hands over nothing for an ID that only looks like the real one', function (string $almost) {
    $id = storeSecret(['id' => 'AbCdEfGhIjKlMnOpQrStUv']);

    $this->postJson("/s/$almost")->assertNotFound();

    $this->assertDatabaseHas('secrets', ['id' => $id]);
    $this->postJson("/s/$id")->assertOk();
})->with([
    'other capitals' => 'abcdefghijklmnopqrstuv',
    'one character short' => 'AbCdEfGhIjKlMnOpQrStU',
    'a database wildcard' => '%25',
]);

it('3.4 answers a used link exactly like one that never existed', function (string $method) {
    config(['app.debug' => false]); // As on a real server.
    $used = storeSecret();
    $this->{$method}("/s/$used")->assertOk();

    $expected = answer($this->{$method}("/s/$used")->assertNotFound());

    foreach (unknownIds() as $what => $id) {
        expect(answer($this->{$method}("/s/$id")))->toBe($expected, "an ID that is $what");
    }
})->with(['asking for JSON' => 'postJson', 'a plain request' => 'post']);

it('3.4 shows the same page without the button for a used link and one that never existed', function () {
    config(['app.debug' => false]); // As on a real server.
    $used = storeSecret();
    $this->postJson("/s/$used")->assertOk();

    $page = $this->get("/s/$used")
        ->assertNotFound()
        ->assertSee('Geheim verlopen of niet gevonden')
        ->assertDontSee('Toon geheim');

    foreach (unknownIds() as $what => $id) {
        expect(answer($this->get("/s/$id")))->toBe(answer($page), "an ID that is $what");
    }
});

it('3.1 writes nothing of a secret to the log when handing it over', function () {
    $log = recordLog();
    $id = storeSecret();

    $this->postJson("/s/$id")->assertOk();
    $this->postJson("/s/$id")->assertNotFound();

    expectNotLogged($log, [...array_values(locked()), $id]);
});

it('3.1 writes nothing of a secret to the log when the database fails', function () {
    $id = storeSecret();
    Schema::drop('secrets');
    $log = recordLog();

    $this->get("/s/$id")->assertInternalServerError();
    $this->postJson("/s/$id")->assertInternalServerError();

    // A stack trace shows only the start of a value.
    expectNotLogged($log, [...array_values(locked()), $id, substr($id, 0, 10)]);
});

it('3.2 leaves nothing of the locked secret in the database file', function () {
    withDatabaseFile(function (string $file) {
        // Random, so that every piece of it is unique. SQLite spreads a long text over several
        // blocks, so we search for many short pieces instead of the whole.
        $ciphertext = rtrim(strtr(base64_encode(random_bytes(15018)), '+/', '-_'), '=');
        $pieces = array_slice(str_split($ciphertext, 32), 0, -1);
        $id = storeSecret(['ciphertext' => $ciphertext]);

        // The database file and anything SQLite keeps next to it.
        $found = function () use ($file, $pieces) {
            clearstatcache();
            $bytes = implode('', array_map(file_get_contents(...), glob($file.'*')));

            return count(array_filter($pieces, fn (string $piece) => str_contains($bytes, $piece)));
        };
        expect($found())->toBeGreaterThan(count($pieces) * 0.9);

        $this->postJson("/s/$id")->assertOk();

        expect($found())->toBe(0);
    });
});

it('3.5 gives the secret to exactly one of several people who press at the same moment', function () {
    withDatabaseFile(function (string $file) {
        $id = storeSecret();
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

        $people = [];
        foreach (range(1, 6) as $person) {
            $process = proc_open(
                [PHP_BINARY, __DIR__.'/Support/open-secret.php', $id, $gate],
                [1 => ['pipe', 'w'], 2 => ['redirect', 1]],
                $pipes,
                env_vars: $environment,
            );
            $people[] = [$process, $pipes[1]];
        }

        foreach ($people as [, $output]) {
            expect(fgets($output))->toBe("ready\n");
        }

        // While we hold the database's write lock, everyone can read but nobody can delete. A version
        // that first looks and then deletes therefore lets everyone look before the first deletion.
        $database = new PDO("sqlite:$file");
        $database->exec('begin immediate');
        flock($closed, LOCK_UN);
        usleep(1_500_000);
        $database->exec('commit');

        $answers = [];
        foreach ($people as [$process, $output]) {
            $answers[] = stream_get_contents($output);
            proc_close($process);
        }
        fclose($closed);

        $statuses = array_map(fn (string $answer) => strtok($answer, "\n"), $answers);
        sort($statuses);

        expect($statuses)->toBe(['200', '404', '404', '404', '404', '404'], implode("\n\n", $answers))
            ->and(DB::table('secrets')->count())->toBe(0);
    });
});
