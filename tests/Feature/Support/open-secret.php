<?php

// Used by test 3.5, which starts several of these at once. Each one gets ready, waits until the test
// lets go of the gate file, and then presses the button for the same secret.

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;

[, $id, $gate] = $argv;
$root = dirname(__DIR__, 3);

require $root.'/vendor/autoload.php';

$kernel = (require $root.'/bootstrap/app.php')->make(Kernel::class);
$kernel->bootstrap();
$request = Request::create("/s/$id", 'POST', server: ['HTTP_ACCEPT' => 'application/json']);

echo "ready\n";
flock(fopen($gate, 'r'), LOCK_SH); // Waits here.

$response = $kernel->handle($request);

echo $response->getStatusCode()."\n".$response->getContent();
