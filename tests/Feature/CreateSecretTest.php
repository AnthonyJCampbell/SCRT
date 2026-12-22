<?php

use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

it('1.9 stores exactly the locked secret, its IV, an ID and the time', function () {
    $this->freezeSecond();

    $response = $this->postJson('/secrets', locked())->assertCreated();

    expect(array_keys($response->json()))->toBe(['id', 'expires_at'])
        ->and(DB::table('secrets')->get()->map(fn ($row) => (array) $row)->all())->toEqual([[
            'id' => $response->json('id'),
            ...lockedSecret(),
            'expires_at' => now()->addDay()->toDateTimeString(),
            'views_left' => 1,
            'created_at' => now()->toDateTimeString(),
        ]]);
});

it('1.9 keeps two secrets apart when two people send the same data', function () {
    $first = $this->postJson('/secrets', locked())->assertCreated()->json('id');
    $second = $this->postJson('/secrets', locked())->assertCreated()->json('id');

    expect($first)->not->toBe($second);
    $this->assertDatabaseCount('secrets', 2);
});

it('1.9 writes nothing of a request to the log, whether it is accepted or refused', function () {
    $log = recordLog();

    $id = $this->postJson('/secrets', locked())->assertCreated()->json('id');
    $this->postJson('/secrets', locked(['key' => 'the-key-that-must-not-be-logged']))
        ->assertUnprocessable();

    expectNotLogged($log, [...array_values(lockedSecret()), $id, 'the-key-that-must-not-be-logged']);
});

it('1.9 writes nothing of a request to the log when saving fails', function () {
    Schema::drop('secrets');
    $log = recordLog();

    $this->postJson('/secrets', locked())->assertInternalServerError();

    expectNotLogged($log, array_values(lockedSecret()));
});

it('1.12 accepts a locked secret of exactly 20,024 characters', function () {
    $ciphertext = str_repeat('A', 20024);

    $this->postJson('/secrets', locked(['ciphertext' => $ciphertext]))->assertCreated();

    $this->assertDatabaseHas('secrets', ['ciphertext' => $ciphertext]);
});

it('1.12 refuses a locked secret that shows how long the secret is', function (int $length) {
    $this->postJson('/secrets', locked(['ciphertext' => str_repeat('A', $length)]))->assertUnprocessable();

    $this->assertDatabaseCount('secrets', 0);
})->with(['1 character, not filled up' => 23, '5,000 characters, not filled up' => 20022]);

it('1.10 refuses bad data and stores nothing', function (array $body) {
    $this->postJson('/secrets', $body)->assertUnprocessable();

    $this->assertDatabaseCount('secrets', 0);
})->with([
    'nothing at all' => [[]],
    'no locked secret' => [Arr::except(locked(), 'ciphertext')],
    'no IV' => [Arr::except(locked(), 'iv')],
    'an empty locked secret' => [locked(['ciphertext' => ''])],
    'a locked secret that is too short' => [locked(['ciphertext' => str_repeat('A', 20023)])],
    'a locked secret that is too long' => [locked(['ciphertext' => str_repeat('A', 20025)])],
    'a huge locked secret' => [locked(['ciphertext' => str_repeat('A', 1_000_000)])],
    'an IV that is too short' => [locked(['iv' => str_repeat('A', 15)])],
    'an IV that is too long' => [locked(['iv' => str_repeat('A', 17)])],
    'a number as locked secret' => [locked(['ciphertext' => 12345678901234567])],
    'a list as locked secret' => [locked(['ciphertext' => [str_repeat('A', 40)]])],
    'no value for the IV' => [locked(['iv' => null])],
    'readable text as locked secret' => [locked(['ciphertext' => str_pad('', 20024, 'this is my password, not locked ')])],
    'plain base64 characters' => [locked(['ciphertext' => str_repeat('ab+/', 5006)])],
    'base64 padding' => [locked(['ciphertext' => str_repeat('A', 20022).'=='])],
    'other characters in the IV' => [locked(['iv' => 'abcDEF012345+/=!'])],
]);

it('1.10 refuses any extra field, so a key or secret is never accepted by accident', function (string $field, ?string $value) {
    $this->postJson('/secrets', locked([$field => $value]))->assertUnprocessable();

    $this->assertDatabaseCount('secrets', 0);
})->with([
    'the key' => ['key', str_repeat('k', 43)],
    'the secret' => ['secret', 'hunter2'],
    'an empty secret' => ['secret', ''],
    'a self-chosen ID' => ['id', str_repeat('a', 22)],
    'a self-chosen time' => ['created_at', '2000-01-01 00:00:00'],
    'anything else' => ['extra', 'value'],
]);

it('1.10 refuses a body that is not valid JSON', function () {
    $headers = ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json'];

    $this->call('POST', '/secrets', server: $headers, content: '{"ciphertext":')
        ->assertUnprocessable();

    $this->assertDatabaseCount('secrets', 0);
});

it('1.11 gives every secret an ID with at least 128 random bits', function () {
    // Makes more links than one address may make in a minute, and the limit is not what is tested here.
    $this->withoutMiddleware(ThrottleRequests::class);

    $ids = collect(range(1, 200))
        ->map(fn () => $this->postJson('/secrets', locked())->assertCreated()->json('id'));

    expect($ids->unique())->toHaveCount(200);
    $ids->each(fn ($id) => expect($id)->toMatch('/^[A-Za-z0-9]{22,}$/'));

    // Length times the bits per character, judged by the characters that actually occur.
    $alphabet = count(array_unique(str_split($ids->implode(''))));
    expect($ids->map(strlen(...))->min() * log($alphabet, 2))->toBeGreaterThanOrEqual(128);

    // A counter or a time stamp would show up as positions that hardly ever change.
    foreach (range(0, 21) as $position) {
        expect($ids->map(fn ($id) => $id[$position])->unique()->count())->toBeGreaterThan(10);
    }
});
