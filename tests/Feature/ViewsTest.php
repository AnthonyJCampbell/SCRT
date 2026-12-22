<?php

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

it('5.2 stores the chosen number of views', function (int $views) {
    $this->postJson('/secrets', locked(['views' => $views]))->assertCreated();

    expect((int) DB::table('secrets')->value('views_left'))->toBe($views);
})->with([1, 2, 11, 9999]);

it('5.2 refuses any other number of views and stores nothing', function (array $body) {
    // First a good request, so that a refusal of every request does not count.
    $this->postJson('/secrets', locked())->assertCreated();

    $this->postJson('/secrets', $body)->assertUnprocessable();

    $this->assertDatabaseCount('secrets', 1);
})->with([
    'no number' => [Arr::except(locked(), 'views')],
    'nothing' => [locked(['views' => null])],
    'zero' => [locked(['views' => 0])],
    'negative' => [locked(['views' => -1])],
    'ten thousand' => [locked(['views' => 10000])],
    'huge' => [locked(['views' => PHP_INT_MAX])],
    'a half' => [locked(['views' => 2.5])],
    'a number as text' => [locked(['views' => '3'])],
    'a word' => [locked(['views' => 'unlimited'])],
    'yes' => [locked(['views' => true])],
    'a list' => [locked(['views' => [3]])],
    'a self-chosen count' => [locked(['views_left' => 100])],
]);

it('5.3 counts every press as one view, and loading the page as none', function () {
    $id = storeSecret(['views_left' => 3]);

    foreach (range(1, 5) as $time) {
        $this->get("/s/$id")->assertOk();
        $this->head("/s/$id")->assertOk();
    }

    $this->postJson("/s/$id")->assertOk()->assertExactJson([...lockedSecret(), 'views_left' => 2]);
    $this->get("/s/$id")->assertOk();
    $this->postJson("/s/$id")->assertOk()->assertExactJson([...lockedSecret(), 'views_left' => 1]);
});

it('5.4 deletes the secret after the last view, and then answers like for any unknown link', function () {
    config(['app.debug' => false]); // As on a real server.
    $id = storeSecret(['views_left' => 2]);
    $other = storeSecret(['views_left' => 2]);

    $this->postJson("/s/$id")->assertOk();
    $this->assertDatabaseHas('secrets', ['id' => $id, 'views_left' => 1]);
    $this->postJson("/s/$id")->assertOk()->assertJsonPath('views_left', 0);

    $this->assertDatabaseMissing('secrets', ['id' => $id]);
    $this->assertDatabaseHas('secrets', ['id' => $other, 'views_left' => 2]);
    expect(answer($this->postJson("/s/$id")->assertNotFound()))
        ->toBe(answer($this->postJson('/s/abc')));
});

it('5.5 gives the secret to exactly three of five people who press at the same moment with three views left', function () {
    withDatabaseFile(function (string $file) {
        $id = storeSecret(['views_left' => 3]);

        $answers = pressAtOnce($file, $id, people: 5);

        $statuses = array_map(fn (string $answer) => strtok($answer, "\n"), $answers);
        sort($statuses);
        expect($statuses)->toBe(['200', '200', '200', '404', '404'], implode("\n\n", $answers))
            ->and(DB::table('secrets')->count())->toBe(0);

        // Each of the three is told a different number.
        $left = collect($answers)
            ->filter(fn (string $answer) => str_starts_with($answer, '200'))
            ->map(fn (string $answer) => json_decode(substr($answer, 4), true)['views_left']);
        expect($left->values()->all())->toEqualCanonicalizing([0, 1, 2]);
    });
});

it('5.7 stops at the expiry time when views are still left', function () {
    $this->freezeSecond();
    $id = $this->postJson('/secrets', locked(['expires_in' => '1h', 'views' => 10]))
        ->assertCreated()->json('id');
    $this->postJson("/s/$id")->assertOk()->assertJsonPath('views_left', 9);

    $this->travelTo(now()->addHour());

    $this->postJson("/s/$id")->assertNotFound();
    $this->assertDatabaseCount('secrets', 0);
});

it('5.7 stops at the last view when the expiry time is still far away', function () {
    $id = $this->postJson('/secrets', locked(['expires_in' => '30d', 'views' => 2]))
        ->assertCreated()->json('id');

    $this->postJson("/s/$id")->assertOk();
    $this->postJson("/s/$id")->assertOk();

    $this->postJson("/s/$id")->assertNotFound();
    $this->assertDatabaseCount('secrets', 0);
});

it('5.3 writes nothing of a secret to the log while its views are used up', function () {
    $log = recordLog();
    $id = $this->postJson('/secrets', locked(['views' => 2]))->assertCreated()->json('id');

    $this->postJson("/s/$id")->assertOk();
    $this->postJson("/s/$id")->assertOk();
    $this->postJson("/s/$id")->assertNotFound();

    expectNotLogged($log, [...array_values(lockedSecret()), $id]);
});
