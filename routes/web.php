<?php

use App\Http\Controllers\SecretController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'home')->name('home');
Route::post('/secrets', [SecretController::class, 'store']);
