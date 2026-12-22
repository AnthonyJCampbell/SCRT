<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

// An expired link is refused anyway. This also deletes the secrets that nobody tries to open.
// Every minute, because the start page says that we keep a secret until its link expires.
Artisan::command('secrets:delete-expired', function () {
    DB::table('secrets')->whereNowOrPast('expires_at')->delete();
})->purpose('Delete the secrets whose link has expired')->everyMinute();
