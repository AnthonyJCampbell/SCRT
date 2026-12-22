<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Testing\TestResponse;

/** Asks for a new link from one address. */
function makeLinkFrom(string $address, array $body = [], array $headers = []): TestResponse
{
    return test()->withServerVariables(['REMOTE_ADDR' => $address])
        ->postJson('/secrets', $body ?: locked(), $headers);
}

function useUpLimit(string $address): void
{
    foreach (range(1, 30) as $number) {
        makeLinkFrom($address)->assertCreated();
    }
}

it('6.1 makes 30 links a minute from one address, then refuses and stores nothing', function () {
    $this->freezeSecond();
    useUpLimit('203.0.113.7');

    $response = makeLinkFrom('203.0.113.7')->assertTooManyRequests();

    expect((int) $response->headers->get('Retry-After'))->toBeGreaterThan(0)->toBeLessThanOrEqual(60);
    $this->assertDatabaseCount('secrets', 30);
});

it('6.1 counts refused requests too', function () {
    foreach (range(1, 30) as $number) {
        makeLinkFrom('203.0.113.7', ['ciphertext' => 'nonsense'])->assertUnprocessable();
    }

    makeLinkFrom('203.0.113.7')->assertTooManyRequests();
    $this->assertDatabaseCount('secrets', 0);
});

it('6.2 makes links again a minute later', function () {
    $this->freezeSecond();
    useUpLimit('203.0.113.7');
    $this->travel(30)->seconds();
    makeLinkFrom('203.0.113.7')->assertTooManyRequests();

    // Trying while refused must not make the wait longer.
    $this->travel(31)->seconds();

    useUpLimit('203.0.113.7');
    makeLinkFrom('203.0.113.7')->assertTooManyRequests();
});

it('6.3 leaves other addresses and opening links alone', function () {
    $id = storeSecret(['views_left' => 40]);
    useUpLimit('203.0.113.7');
    makeLinkFrom('203.0.113.7')->assertTooManyRequests();

    foreach (range(1, 35) as $number) {
        $this->get('/')->assertOk();
        $this->get("/s/$id")->assertOk();
        $this->postJson("/s/$id")->assertOk();
    }

    makeLinkFrom('198.51.100.20')->assertCreated();
});

it('6.4 keeps the count in a store that lives in memory', function () {
    $store = config('cache.limiter');

    expect($store)->toBeString()
        ->and(config("cache.stores.$store.driver"))->toBeIn(['apc', 'array']);
});

it('6.4 puts no address in the database or the log, also not hashed', function () {
    // If the count went to the usual store, this would make it show up in the database.
    config(['cache.default' => 'database']);
    $log = recordLog();
    $address = '203.0.113.7';

    useUpLimit($address);
    makeLinkFrom($address)->assertTooManyRequests();

    $database = collect(Schema::getTableListing())
        ->map(fn (string $table) => DB::table($table)->get()->toJson())
        ->implode("\n");
    $traces = [$address];
    foreach (['', 'links', 'secrets', '|', 'localhost|'] as $prefix) {
        foreach (['md5', 'sha1', 'sha256'] as $hash) {
            $traces[] = hash($hash, $prefix.$address);
        }
    }

    foreach ($traces as $trace) {
        expect($database)->not->toContain($trace);
    }
    // Laravel names the count after a hash of its own choosing, so the cache must stay empty.
    $this->assertDatabaseCount('cache', 0);
    expectNotLogged($log, $traces);
});

it('6.5 holds for a script that skips the page and pretends to be someone else', function () {
    foreach (range(1, 30) as $number) {
        makeLinkFrom('203.0.113.7', headers: ['X-Forwarded-For' => "198.51.100.$number"])->assertCreated();
    }

    $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.7'])
        ->call('POST', '/secrets', locked(), server: ['HTTP_X_FORWARDED_FOR' => '192.0.2.1'])
        ->assertTooManyRequests();
    $this->assertDatabaseCount('secrets', 30);
});

it('6.1 counts one IPv6 connection as one visitor, although it has endless addresses', function () {
    $this->freezeSecond();
    foreach (range(1, 30) as $number) {
        makeLinkFrom("2001:db8:1:2::$number")->assertCreated();
    }

    makeLinkFrom('2001:db8:1:2:ffff::1')->assertTooManyRequests();
    makeLinkFrom('2001:db8:1:3::1')->assertCreated();
});
