<?php

use App\Http\Middleware\AddSecurityHeaders;
use App\Http\Middleware\SetLanguage;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;

// Otherwise the stack trace of an error puts the start of an ID or a locked secret in the log.
ini_set('zend.exception_ignore_args', '1');

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php', commands: __DIR__.'/../routes/console.php')
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(AddSecurityHeaders::class);
        // Prepended, so that the maintenance page is in the right language too.
        $middleware->prepend(SetLanguage::class);

        // What we believe from a hosting platform. AppServiceProvider decides whether there is one.
        $middleware->trustProxies(headers: Request::HEADER_X_FORWARDED_FOR | Request::HEADER_X_FORWARDED_PROTO);

        // We remember nothing about visitors, so there are no cookies and no sessions.
        $middleware->web(remove: [
            EncryptCookies::class,
            AddQueuedCookiesToResponse::class,
            StartSession::class,
            ShareErrorsFromSession::class,
        ]);

        // Without a session there is no CSRF token. Instead, the browser's Sec-Fetch-Site header has to
        // say that a request comes from our own page.
        $middleware->preventRequestForgery(originOnly: true);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
