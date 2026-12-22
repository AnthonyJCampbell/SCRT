<?php

it('shows the start page', function () {
    $this->get('/')->assertOk()->assertSee('Share a secret');
});

it('shows our own page when a page does not exist', function () {
    $this->get('/does-not-exist')->assertNotFound()->assertSee('Back to the start page');
});
