<?php

use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

it('shows the start page in Dutch', function () {
    $this->get('/')
        ->assertOk()
        ->assertSee('<html lang="nl">', escape: false)
        ->assertSee('Geheim aanmaken');
});

it('shows our own page in Dutch when a page does not exist', function () {
    $this->get('/does-not-exist')
        ->assertNotFound()
        ->assertSee('Pagina niet gevonden')
        ->assertSee('Terug naar de startpagina');
});

it('has a Dutch translation for every text on our pages', function () {
    $dutch = json_decode(File::get(lang_path('nl.json')), associative: true);

    // Every text on a page is written as __('...').
    $texts = collect(File::allFiles(resource_path('views')))
        ->flatMap(fn ($view) => Str::matchAll("/__\('(.+?)'\)/", $view->getContents()));

    expect($texts)->not->toBeEmpty()
        ->and($texts->diff(array_keys($dutch))->all())->toBeEmpty();
});
