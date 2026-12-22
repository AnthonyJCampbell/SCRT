<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Picks the language of the page: the one the visitor chose, or else that of the browser.
 */
class SetLanguage
{
    /** English comes first, because it is for every browser that asks for neither. */
    private const array LANGUAGES = ['en', 'nl'];

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $choice = $request->cookie('language'); // Can be anything, also an array.

        app()->setLocale(in_array($choice, self::LANGUAGES, true)
            ? $choice
            : $request->getPreferredLanguage(self::LANGUAGES) ?? 'en');

        return $next($request);
    }
}
