<?php

namespace Tests\Feature;

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Http\Request;
use Tests\TestCase;

class SharedAppVersionTest extends TestCase
{
    public function test_app_version_is_shared_with_inertia(): void
    {
        config(['app.version' => '1.2.3']);

        $props = (new HandleInertiaRequests)->share(Request::create('/'));

        $this->assertSame('1.2.3', $props['appVersion']);
    }

    public function test_missing_app_version_is_shared_as_null(): void
    {
        config(['app.version' => null]);

        $props = (new HandleInertiaRequests)->share(Request::create('/'));

        $this->assertNull($props['appVersion']);
    }
}
