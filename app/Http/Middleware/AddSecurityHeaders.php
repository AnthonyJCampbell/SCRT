<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Tells the browser what our pages may do. Applies to every response, including error pages.
 */
class AddSecurityHeaders
{
    /**
     * The page may only load files from, and send data to, our own server.
     */
    private const string CONTENT_SECURITY_POLICY = "default-src 'none'; script-src 'self'; style-src 'self'; "
        ."img-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $response->headers->set('Content-Security-Policy', self::CONTENT_SECURITY_POLICY);
        $response->headers->set('Cache-Control', 'no-store');              // Keep no copy of the page.
        $response->headers->set('Referrer-Policy', 'no-referrer');         // Never pass a secret's link on.
        $response->headers->set('X-Content-Type-Options', 'nosniff');      // Don't guess file types.

        if ($request->isSecure()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000');
        }

        return $response;
    }
}
