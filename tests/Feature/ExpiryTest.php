<?php

use Cron\CronExpression;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

it('4.2 stores the chosen lifetime and says until when the link works', function (string $choice, ?int $seconds) {
    $this->freezeSecond();

    $response = $this->postJson('/secrets', locked(['expires_in' => $choice]))->assertCreated();

    $expected = $seconds === null ? null : now()->addSeconds($seconds);
    expect(DB::table('secrets')->value('expires_at'))->toBe($expected?->toDateTimeString());

    $told = $response->assertJsonStructure(['id', 'expires_at'])->json('expires_at');
    if ($expected === null) {
        expect($told)->toBeNull();
    } else {
        expect($told)->toMatch('/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|\+00:00)$/')
            ->and(Carbon::parse($told)->equalTo($expected))->toBeTrue();
    }
})->with([
    '1 hour' => ['1h', 3600],
    '1 day' => ['1d', 86400],
    '7 days' => ['7d', 7 * 86400],
    '30 days' => ['30d', 30 * 86400],
    'never' => ['never', null],
]);

it('4.2 refuses any other lifetime and stores nothing', function (array $body) {
    // First a good request, so that a refusal of every request does not count.
    $this->postJson('/secrets', locked())->assertCreated();

    $this->postJson('/secrets', $body)->assertUnprocessable();

    $this->assertDatabaseCount('secrets', 1);
})->with([
    'no lifetime' => [Arr::except(locked(), 'expires_in')],
    'an empty one' => [locked(['expires_in' => ''])],
    'nothing' => [locked(['expires_in' => null])],
    'another duration' => [locked(['expires_in' => '2h'])],
    'a longer one' => [locked(['expires_in' => '365d'])],
    'other capitals' => [locked(['expires_in' => 'Never'])],
    'seconds as a number' => [locked(['expires_in' => 3600])],
    'a list' => [locked(['expires_in' => ['1d']])],
    'a self-chosen moment' => [locked(['expires_at' => '2099-01-01T00:00:00Z'])],
]);

it('4.4 hands over the secret a second before the expiry moment', function () {
    $this->freezeSecond();
    $id = $this->postJson('/secrets', locked(['expires_in' => '1h']))->assertCreated()->json('id');

    $this->travelTo(now()->addHour()->subSecond());

    $this->postJson("/s/$id")->assertOk();
});

it('4.4 refuses from the expiry moment on, like a used link, and deletes the secret', function (int $late) {
    config(['app.debug' => false]); // As on a real server.
    $this->freezeSecond();
    $id = $this->postJson('/secrets', locked(['expires_in' => '1h', 'views' => 3]))
        ->assertCreated()->json('id');
    $expected = answer($this->postJson('/s/'.Str::random(22))->assertNotFound());

    $this->travelTo(now()->addHour()->addSeconds($late));

    expect(answer($this->postJson("/s/$id")))->toBe($expected);
    $this->assertDatabaseMissing('secrets', ['id' => $id]);
})->with(['exactly at that moment' => 0, 'a second later' => 1, 'a year later' => 365 * 86400]);

it('4.4 shows the page without the button when an expired link is opened, and only looks', function () {
    $this->freezeSecond();
    $id = storeSecret(['expires_at' => now()->addHour(), 'views_left' => 3]);
    $this->get("/s/$id")->assertOk()->assertSee('Toon geheim');

    $this->travelTo(now()->addHour());

    $this->get("/s/$id")
        ->assertNotFound()
        ->assertSee('Secret verlopen of niet gevonden')
        ->assertDontSee('Toon geheim');
    $this->assertDatabaseHas('secrets', ['id' => $id, 'views_left' => 3]);
});

it('4.5 deletes expired secrets that nobody opens, and no others', function () {
    $this->freezeSecond();
    storeSecret(['expires_at' => now()->subYear()]);
    storeSecret(['expires_at' => now()->subSecond(), 'views_left' => 10]);
    storeSecret(['expires_at' => now()]);
    $kept = [
        storeSecret(['expires_at' => now()->addSecond()]),
        storeSecret(['expires_at' => now()->addDays(30)]),
        storeSecret(['expires_at' => null, 'created_at' => now()->subYears(5)]),
    ];

    expect(Artisan::call('secrets:delete-expired'))->toBe(0);

    expect(DB::table('secrets')->pluck('id')->all())->toEqualCanonicalizing($kept);
});

it('4.5 runs that clean-up at least every hour, at any time of day', function () {
    Artisan::call('schedule:list'); // Loads the schedule.

    $event = collect(app(Schedule::class)->events())
        ->first(fn ($event) => str_contains((string) $event->command, 'secrets:delete-expired'));
    expect($event)->not->toBeNull('secrets:delete-expired is not scheduled')
        ->and($event->runsInEnvironment('production'))->toBeTrue();

    $runs = (new CronExpression($event->expression))->getMultipleRunDates(200, '2027-01-01');
    foreach (array_slice($runs, 1) as $number => $run) {
        expect($run->getTimestamp() - $runs[$number]->getTimestamp())->toBeLessThanOrEqual(3600);
    }
    foreach (range(0, 7 * 24) as $hour) {
        $this->travelTo(Carbon::parse('2027-01-01 00:00')->addHours($hour));
        expect($event->filtersPass(app()))->toBeTrue();
    }
});

// The start page says that we keep a secret until the link expires, so an hour late is too late.
it('4.5 runs that clean-up every minute', function () {
    Artisan::call('schedule:list'); // Loads the schedule.

    $event = collect(app(Schedule::class)->events())
        ->first(fn ($event) => str_contains((string) $event->command, 'secrets:delete-expired'));

    expect($event?->expression)->toBe('* * * * *');
});

it('4.6 keeps a link that never expires until its last view, and then deletes it', function () {
    $id = $this->postJson('/secrets', locked(['expires_in' => 'never', 'views' => 2]))
        ->assertCreated()->json('id');

    $this->travelTo(now()->addYears(5));
    Artisan::call('secrets:delete-expired');

    $this->postJson("/s/$id")->assertOk()->assertJsonPath('views_left', 1);
    $this->postJson("/s/$id")->assertOk()->assertJsonPath('views_left', 0);
    $this->postJson("/s/$id")->assertNotFound();
    $this->assertDatabaseCount('secrets', 0);
});

it('4.4 writes nothing of a secret to the log when it expires or is cleaned up', function () {
    $log = recordLog();
    $opened = $this->postJson('/secrets', locked(['expires_in' => '1h']))->assertCreated()->json('id');
    $forgotten = $this->postJson('/secrets', locked(['expires_in' => '1h']))->assertCreated()->json('id');

    $this->travelTo(now()->addHours(2));
    $this->postJson("/s/$opened")->assertNotFound();
    Artisan::call('secrets:delete-expired');

    expectNotLogged($log, [...array_values(lockedSecret()), $opened, $forgotten]);
    expect(Artisan::output())->not->toContain($forgotten);
});
