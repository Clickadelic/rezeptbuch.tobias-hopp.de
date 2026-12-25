<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Media;
use App\Models\Recipe;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class RecipeSuggestionsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug');
            $table->timestamps();
        });

        Schema::create('recipes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->nullable();
            $table->foreignId('category_id')->nullable();
            $table->string('name');
            $table->string('slug');
            $table->string('status');
            $table->string('punchline')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('file_name');
            $table->string('mime_type');
            $table->string('path');
            $table->string('disk');
            $table->string('file_hash');
            $table->unsignedBigInteger('size');
            $table->timestamps();
        });

        Schema::create('recipe_media', function (Blueprint $table) {
            $table->id();
            $table->uuid('recipe_id');
            $table->unsignedBigInteger('media_id');
            $table->string('collection')->nullable();
            $table->boolean('is_primary')->default(false);
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('recipe_media');
        Schema::dropIfExists('media');
        Schema::dropIfExists('recipes');
        Schema::dropIfExists('categories');

        parent::tearDown();
    }

    public function test_it_returns_unique_matching_published_recipes_with_primary_image_and_category(): void
    {
        $category = Category::forceCreate([
            'id' => 1,
            'name' => 'Nachtisch',
            'slug' => 'nachtisch',
        ]);
        $recipe = Recipe::create([
            'user_id' => 1,
            'category_id' => $category->id,
            'name' => 'Zitronenkuchen',
            'slug' => 'zitronenkuchen',
            'punchline' => 'Frisch und fruchtig',
            'status' => 'published',
            'created_at' => now()->subMinutes(2),
        ]);
        $duplicate = Recipe::create([
            'user_id' => 1,
            'category_id' => $category->id,
            'name' => 'Zitronenkuchen',
            'slug' => 'zitronenkuchen-kopie',
            'punchline' => 'Frisch und fruchtig',
            'status' => 'published',
            'created_at' => now(),
        ]);
        $media = Media::create([
            'name' => 'Zitronenkuchen',
            'file_name' => 'zitronenkuchen.jpg',
            'mime_type' => 'image/jpeg',
            'path' => 'recipes/zitronenkuchen.jpg',
            'disk' => 'public',
            'file_hash' => str_repeat('a', 64),
            'size' => 1024,
        ]);
        $recipe->media()->attach($media->id, ['is_primary' => true]);
        $duplicate->media()->attach($media->id, ['is_primary' => true]);
        Recipe::create([
            'user_id' => 1,
            'category_id' => $category->id,
            'name' => 'Zitronenkuchen Entwurf',
            'slug' => 'zitronenkuchen-entwurf',
            'status' => 'draft',
        ]);

        $response = $this->getJson(route('recipes.suggestions', ['search' => 'Zitrone']));

        $response->assertOk()
            ->assertJsonCount(1, 'recipes')
            ->assertJsonPath('recipes.0.name', 'Zitronenkuchen')
            ->assertJsonPath('recipes.0.subtitle', 'Frisch und fruchtig')
            ->assertJsonPath('recipes.0.image', asset('storage/recipes/zitronenkuchen.jpg'))
            ->assertJsonPath('recipes.0.category.id', $category->id)
            ->assertJsonPath('recipes.0.category.name', 'Nachtisch');
    }

    public function test_it_returns_no_suggestions_for_queries_shorter_than_three_characters(): void
    {
        $response = $this->getJson(route('recipes.suggestions', ['search' => 'ab']));

        $response->assertOk()
            ->assertExactJson(['recipes' => []]);
    }
}
