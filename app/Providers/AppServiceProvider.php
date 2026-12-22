<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Middleware\TrustProxies;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // A platform in front of SCRT tells us in headers which address the visitor has and that the
        // connection is safe. Without one we don't believe those headers, because anyone can send them
        // and get around the limit below.
        if (config('app.behind_platform')) {
            TrustProxies::at('*');
        }

        RateLimiter::for('new-links', fn (Request $request) => Limit::perMinute(30)->by($request->ip()));
    }
}
