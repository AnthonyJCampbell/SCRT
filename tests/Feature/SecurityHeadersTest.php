<?php

it('sends the security headers with every page, including errors', function (string $url) {
    $response = $this->get($url);

    expect($response->headers->get('Cache-Control'))->toContain('no-store');
    $response->assertHeader('Referrer-Policy', 'no-referrer');
    $response->assertHeader('X-Content-Type-Options', 'nosniff');
})->with(['/', '/does-not-exist']);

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
