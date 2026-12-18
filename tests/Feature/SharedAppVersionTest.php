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

    public function test_deployed_version_is_read_from_artifact(): void
    {
        $originalBasePath = $this->app->basePath();
        $directory = sys_get_temp_dir().DIRECTORY_SEPARATOR.'rezeptbuch-version-'.bin2hex(random_bytes(8));
        mkdir($directory);

        try {
            file_put_contents($directory.DIRECTORY_SEPARATOR.'.app-version', '1.2.3');
            $this->app->setBasePath($directory);

            $config = require $originalBasePath.DIRECTORY_SEPARATOR.'config'.DIRECTORY_SEPARATOR.'app.php';
            $this->assertSame('1.2.3', $config['version']);
        } finally {
            $this->app->setBasePath($originalBasePath);
            unlink($directory.DIRECTORY_SEPARATOR.'.app-version');
            rmdir($directory);
        }
    }
}
