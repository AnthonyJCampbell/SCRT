<?php

use App\Http\Controllers\SecretController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'home')->name('home');
Route::post('/secrets', [SecretController::class, 'store'])->middleware('throttle:new-links');

Route::get('/s/{id}', [SecretController::class, 'show']);
Route::post('/s/{id}', [SecretController::class, 'open']);
