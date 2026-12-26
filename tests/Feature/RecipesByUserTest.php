<?php

namespace Tests\Feature;

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class RecipesByUserTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('avatar')->nullable();
        });
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug');
        });
        Schema::create('recipes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('user_id');
            $table->foreignId('category_id');
            $table->string('name');
            $table->string('slug');
            $table->string('status');
            $table->timestamps();
        });
        Schema::create('ingredients', function (Blueprint $table) {
            $table->id();
            $table->string('name');
        });
        Schema::create('recipe_ingredient', function (Blueprint $table) {
            $table->uuid('recipe_id');
            $table->foreignId('ingredient_id');
            $table->string('quantity');
            $table->string('unit');
            $table->timestamps();
        });
        Schema::create('media', function (Blueprint $table) {
            $table->id();
        });
        Schema::create('recipe_media', function (Blueprint $table) {
            $table->uuid('recipe_id');
            $table->foreignId('media_id');
            $table->string('collection')->nullable();
            $table->boolean('is_primary')->default(false);
            $table->integer('position')->default(0);
            $table->timestamps();
        });
        Schema::create('comments', function (Blueprint $table) {
            $table->id();
            $table->uuid('recipe_id');
            $table->unsignedBigInteger('parent_id')->nullable();
        });
        Schema::create('recipe_ratings', function (Blueprint $table) {
            $table->id();
            $table->uuid('recipe_id');
            $table->foreignId('user_id');
            $table->integer('rating');
        });
    }

    public function test_it_displays_only_the_selected_users_published_recipes_in_the_standard_listing_shape(): void
    {
        DB::table('users')->insert([
            ['id' => 1, 'name' => 'Author'],
            ['id' => 2, 'name' => 'Other'],
        ]);
        DB::table('categories')->insert(['id' => 1, 'name' => 'Dessert', 'slug' => 'dessert']);
        DB::table('recipes')->insert([
            ['id' => '00000000-0000-0000-0000-000000000001', 'user_id' => 1, 'category_id' => 1, 'name' => 'Published', 'slug' => 'published', 'status' => 'published'],
            ['id' => '00000000-0000-0000-0000-000000000002', 'user_id' => 1, 'category_id' => 1, 'name' => 'Draft', 'slug' => 'draft', 'status' => 'draft'],
            ['id' => '00000000-0000-0000-0000-000000000003', 'user_id' => 2, 'category_id' => 1, 'name' => 'Other', 'slug' => 'other', 'status' => 'published'],
        ]);

        $this->get(route('recipes.byUser', ['user' => 1]), [
            'X-Inertia' => 'true',
            'X-Inertia-Version' => (new HandleInertiaRequests)->version(Request::create('/')),
        ])
            ->assertOk()
            ->assertJsonPath('component', 'Recipes/Index')
            ->assertJsonCount(1, 'props.recipes.data')
            ->assertJsonPath('props.recipes.data.0.name', 'Published')
            ->assertJsonPath('props.recipes.data.0.category.slug', 'dessert')
            ->assertJsonPath('props.recipes.data.0.user.name', 'Author')
            ->assertJsonPath('props.recipes.data.0.comments_count', 0);
    }

    public function test_user_and_single_recipe_urls_match_different_routes(): void
    {
        $this->assertSame('recipes.byUser', Route::getRoutes()->match(Request::create('/rezepte/von/1'))->getName());
        $this->assertSame('recipes.show', Route::getRoutes()->match(Request::create('/rezepte/published'))->getName());
        $this->get('/rezepte/von/999')->assertNotFound();
    }
}
