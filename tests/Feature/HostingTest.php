<?php

use App\Providers\AppServiceProvider;

/** Starts the app the way the hosted version does. */
function behindPlatform(): void
{
    config(['app.behind_platform' => true]);
    (new AppServiceProvider(app()))->boot();
}

it('9.2 gives https addresses and HSTS when the platform received the request over HTTPS', function () {
    behindPlatform();

    $this->get('http://localhost/', ['X-Forwarded-Proto' => 'https'])
        ->assertSee('href="https://localhost"', escape: false)
        ->assertHeader('Strict-Transport-Security');
});

it('6.3 counts visitors apart when they come through a hosting platform', function () {
    behindPlatform();
    $press = fn (string $visitor) => $this->postJson('/secrets', locked(), ['X-Forwarded-For' => $visitor]);

    foreach (range(1, 30) as $time) {
        $press('203.0.113.1')->assertCreated();
    }

    $press('203.0.113.1')->assertTooManyRequests();
    $press('203.0.113.2')->assertCreated();
});

it('9.6 says that it is a demo, only when it is one', function () {
    $notice = 'Dit is een demo. Gebruik geen echte wachtwoorden.';

    $this->get('/')->assertDontSee($notice);

    config(['app.demo' => true]);
    $this->get('/')->assertSee($notice);
});
