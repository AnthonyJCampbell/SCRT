<?php

// Only what differs from Laravel's defaults; the framework fills in the rest.
return [
    'locale' => 'nl',

    // A public demo warns visitors not to share real passwords.
    'demo' => env('SCRT_DEMO', false),

    // Whether SCRT can only be reached through a hosting platform or web server that stands in front of it.
    'behind_platform' => env('SCRT_BEHIND_PLATFORM', false),
];
