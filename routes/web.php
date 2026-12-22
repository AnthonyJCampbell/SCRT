<?php

use App\Http\Controllers\SecretController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'home')->name('home');
Route::post('/secrets', [SecretController::class, 'store']);

Route::view('/s/{id}', 'secret'); // Never looks at the ID: loading the page must not use up the secret.
Route::post('/s/{id}', [SecretController::class, 'open']);
