<?php

// Only what differs from Laravel's defaults; the framework fills in the rest.
return [
    // Laravel's session table would store every visitor's IP address. An encrypted cookie stores nothing on the server.
    'driver' => env('SESSION_DRIVER', 'cookie'),
    'same_site' => 'strict',
];
