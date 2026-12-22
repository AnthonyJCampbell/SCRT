<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Every server test runs against the full app, with a fresh, empty database.
pest()->extend(TestCase::class)->use(RefreshDatabase::class)->in('Feature');
