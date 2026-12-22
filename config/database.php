<?php

// Only what differs from Laravel's defaults; the framework fills in the rest.
return [
    'default' => env('DB_CONNECTION', 'sqlite'),

    'connections' => [
        'sqlite' => [
            'driver' => 'sqlite',
            'database' => env('DB_DATABASE', database_path('database.sqlite')),
            'prefix' => '',
            'foreign_key_constraints' => true,

            // Wait up to 5 seconds when two requests write at the same moment, instead of failing.
            'busy_timeout' => 5000,

            // By default SQLite leaves deleted data in the file. This overwrites it with zeros.
            'pragmas' => ['secure_delete' => 'on'],

            // When a query fails, Laravel logs it with its values. This leaves the values out, because they are secrets.
            'mask_bindings_in_exception_messages' => true,
        ],
    ],
];
