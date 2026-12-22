<?php

// Only what differs from Laravel's defaults; the framework fills in the rest.
return [
    // Where new links are counted per IP address. It must be a store in memory, "array" or "apc", so
    // that no address is ever written to disk. "array" forgets everything after each request, unless
    // one process keeps running, so a server needs "apc".
    'limiter' => env('CACHE_LIMITER', 'array'),

    'stores' => [
        'apc' => ['driver' => 'apc'],
    ],
];
