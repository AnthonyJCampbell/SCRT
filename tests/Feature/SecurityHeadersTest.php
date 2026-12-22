<?php

use Illuminate\Support\Facades\DB;

it('sends the security headers with every page, including errors', function (string $url) {
    $response = $this->get($url);

    expect($response->headers->get('Cache-Control'))->toContain('no-store');
    $response->assertHeader('Referrer-Policy', 'no-referrer');
    $response->assertHeader('X-Content-Type-Options', 'nosniff');
})->with(['/', '/does-not-exist']);

it('2.9 sets no cookie on any page or request', function () {
    expect($this->get('/')->headers->getCookies())->toBe([], 'cookies on the start page');

    $id = str_repeat('a', 22);
    DB::table('secrets')->insert(['id' => $id, ...lockedSecret(), 'views_left' => 1, 'created_at' => now()]);

    $responses = [
        'the page of a secret' => $this->get("/s/$id")->assertOk(),
        'a page that does not exist' => $this->get('/does-not-exist'),
        'creating a link' => $this->postJson('/secrets', locked()),
        'a refused link' => $this->postJson('/secrets', []),
        'handing over a secret' => $this->postJson("/s/$id")->assertOk(),
        'a secret that is gone' => $this->postJson("/s/$id")->assertNotFound(),
        'the page of a secret that is gone' => $this->get("/s/$id")->assertNotFound(),
    ];

    foreach ($responses as $what => $response) {
        expect($response->headers->getCookies())->toBe([], "cookies on $what");
    }
});

it('lets a page load files from our own server only', function () {
    $policy = $this->get('/')->headers->get('Content-Security-Policy');

    expect($policy)
        ->toContain("default-src 'none'")
        ->not->toContain('http')
        ->not->toContain('unsafe');
});

it('insists on HTTPS once a visitor uses it', function () {
    $this->get('https://localhost/')->assertHeader('Strict-Transport-Security');
    $this->get('http://localhost/')->assertHeaderMissing('Strict-Transport-Security');
});
