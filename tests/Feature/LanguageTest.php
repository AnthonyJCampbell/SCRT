<?php

use Illuminate\Support\Facades\File;
use Illuminate\Testing\TestResponse;

/** Checks the language of a page, and that it offers the switch. */
function expectLanguage(TestResponse $response, string $language): void
{
    $response->assertSee('<html lang="'.$language.'">', escape: false)
        ->assertSee($language === 'nl' ? 'Secret aanmaken' : 'Create a secret')
        ->assertSee('Taal / Language');
}

it('7.4 follows the language of the browser', function (string $header, string $language) {
    $response = $this->withHeader('Accept-Language', $header)->get('/')->assertOk();

    expectLanguage($response, $language);
})->with([
    'Dutch' => ['nl', 'nl'],
    'Dutch with English after it' => ['nl-NL,nl;q=0.9,en;q=0.8', 'nl'],
    'Belgian Dutch' => ['nl-BE', 'nl'],
    'English' => ['en-GB,en;q=0.9', 'en'],
    'English with Dutch after it' => ['en-US,en;q=0.9,nl;q=0.8', 'en'],
    'German' => ['de-DE,de;q=0.9', 'en'],
    'French' => ['fr', 'en'],
    'nothing' => ['', 'en'],
    'anything' => ['*', 'en'],
    'nonsense' => [';;;q=,<nl>', 'en'],
    'very long' => [str_repeat('de,', 3000), 'en'],
]);

it('7.5 uses the chosen language instead of that of the browser', function (string $choice, string $header) {
    $response = $this->withUnencryptedCookie('language', $choice)
        ->withHeader('Accept-Language', $header)
        ->get('/')
        ->assertOk();

    expectLanguage($response, $choice);
    // Only the browser sets the cookie, when someone switches.
    expect($response->headers->getCookies())->toBe([]);
})->with([
    'English in a Dutch browser' => ['en', 'nl-NL'],
    'Dutch in an English browser' => ['nl', 'en-US'],
]);

it('7.6 shows a normal page for any other value in the cookie', function (mixed $value) {
    foreach (['nl-NL' => 'nl', 'de-DE' => 'en'] as $header => $language) {
        $response = $this->withUnencryptedCookies(['language' => $value])
            ->withHeader('Accept-Language', $header)
            ->get('/')
            ->assertOk()
            ->assertDontSee('<script>alert', escape: false);

        expectLanguage($response, $language);
        expect($response->headers->getCookies())->toBe([]);
        $this->get('/does-not-exist')->assertNotFound();
    }
})->with([
    'empty' => [''],
    'another language' => ['de'],
    'capitals' => ['EN'],
    'a region' => ['en-US'],
    'a path' => ['../../etc/passwd'],
    'HTML' => ['"><script>alert(1)</script>'],
    'a null byte' => ["en\0"],
    'very long' => [str_repeat('a', 10_000)],
    'a list' => [['en']],
    'a nested list' => [['a' => ['b' => 'c']]],
]);

it('7.2 has every page in both languages', function (Closure $url, int $status, string $english, string $dutch) {
    $url = $url();
    $translations = json_decode(File::get(lang_path('nl.json')), associative: true);

    foreach (['en' => $english, 'nl' => $dutch] as $language => $text) {
        $response = $this->withHeader('Accept-Language', $language)->get($url)
            ->assertStatus($status)
            ->assertSee('<html lang="'.$language.'">', escape: false)
            ->assertSee('Taal / Language')
            ->assertSee($text, escape: false);

        if ($language !== 'en') {
            continue;
        }

        foreach ($translations as $key => $translation) {
            // The part before a placeholder such as ":moment".
            $start = preg_split('/:[a-z]+/', $translation)[0];
            if ($translation !== $key) {
                $response->assertDontSee($start);
            }
        }
    }
})->with([
    'the start page' => [fn () => '/', 200, 'Create share link', 'Deellink aanmaken'],
    'the page of a secret' => [fn () => '/s/'.storeSecret(), 200, '<title>View secret · SCRT', '<title>Secret bekijken · SCRT'],
    'a secret that is gone' => [fn () => '/s/'.str_repeat('a', 22), 404, '<title>Secret expired or not found · SCRT', '<title>Secret verlopen of niet gevonden · SCRT'],
    'a page that does not exist' => [fn () => '/does-not-exist', 404, 'Back to the start page', 'Terug naar de startpagina'],
]);

it('7.2 has the maintenance page in the chosen language', function () {
    // In memory, so that the test doesn't take down the app next to it.
    config(['app.maintenance.driver' => 'cache', 'app.maintenance.store' => 'array']);
    app()->maintenanceMode()->activate([]);

    $this->withHeader('Accept-Language', 'en')->get('/')
        ->assertStatus(503)
        ->assertSee('<html lang="en">', escape: false);
});

it('7.2 explains these errors in English as well as in Dutch', function (string $key, string $english) {
    app()->setLocale('en');

    expect(__($key))->toBe($english);
})->with([
    ['Page Expired', 'This page has expired'],
    ['Too Many Requests', 'It is a bit too busy right now. Try again in a minute.'],
    ['Server Error', 'Something went wrong on our side'],
]);
