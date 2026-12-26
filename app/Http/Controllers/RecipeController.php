<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Http\Request;
use Illluminate\Http\Response;
use Illuminate\Http\JsonResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

use App\Models\Recipe;
use App\Models\Category;
use App\Models\Ingredient;
use App\Models\Media;
use App\Models\User;
use App\Http\Resources\RecipeResource;
use App\Http\Requests\StoreRecipeRequest;
use App\Services\RecipePdfService;

class RecipeController extends Controller
{
	/**
	 * Displays a list of all recipes.
	 */
	public function index()
	{
		$recipes = Recipe::with([
			'ingredients' => fn($q) => $q->withPivot(['quantity', 'unit']),
			'media',
			'category',
			'user:id,name,avatar',
		])
			->withCount('comments')
			->where('status', 'published')
			->orderBy('created_at', 'desc')
			->paginate(25);

		// Transform each item in the paginator using the RecipeResource
		$recipes->getCollection()->transform(function ($recipe) {
			return (new RecipeResource($recipe))->toArray(request());
		});

		// Return the paginator as-is so frontend still receives
		// the classic Inertia/Laravel pagination shape
		return Inertia::render('Recipes/Index', [
			'recipes' => $recipes,
		]);
	}

	/**
	 * Shows the creation form.
	 */
	public function create()
	{
		return Inertia::render('Recipes/Create', [
			'ingredients' => Ingredient::orderBy('name')->select('id', 'name')->get(),
			'categories'  => Category::orderBy('id')->select('id', 'name')->get(),
		]);
	}

	/**
	 * Displays a single recipe.
	 */
	public function show(Recipe $recipe)
	{
		if ($recipe->status !== 'published') {
			abort(404);
		}

		$recipe->load([
			'ingredients' => fn($q) => $q->withPivot(['quantity', 'unit'])->orderBy('quantity', 'desc'),
			'category',
			'media',
			'user:id,name,avatar',
		]);

		$related = Recipe::with(['category', 'user:id,name,avatar', 'media'])
			->where('category_id', $recipe->category_id)
			->where('id', '!=', $recipe->id)
			->where('status', 'published')
			->inRandomOrder()
			->take(5)
			->get();

		// Transform related recipes via RecipeResource so frontend gets the same shape
		$relatedTransformed = $related->map(function ($relatedRecipe) {
			return (new RecipeResource($relatedRecipe))->toArray(request());
		});

		return Inertia::render('Recipes/Show', [
			'recipe' => (new RecipeResource($recipe))->resolve(),
			'related'     => $relatedTransformed,
			'is_favorite' => Auth::check()
				? $recipe->favoritedBy()->where('user_id', Auth::id())->exists()
				: false,
		]);
	}

	/**
	 * Store a newly created recipe in storage.
	 */
	public function store(StoreRecipeRequest $request)
	{
		$userId = Auth::id();

		// 1️⃣ Rezept anlegen
		$recipe = Recipe::create([
			'id'                       => Str::uuid()->toString(),
			'name'                     => $request->input('name'),
			'status'                   => $request->input('status'),
			'slug'                     => $request->input('slug') ?? Str::slug($request->input('name'), '-', 'de'),
			'punchline'                => $request->input('punchline'),
			'description'              => $request->input('description'),
			'difficulty'               => $request->input('difficulty'),
			'rating'                   => $request->input('rating', 0),
			'preparation_time'         => $request->input('preparation_time', 0),
			'preparation_instructions' => $request->input('preparation_instructions'),
			'user_id'                  => $request->input('user_id', $userId),
			'category_id'              => $request->input('category_id'),
			'is_veggy'                 => $request->input('is_veggy'),
		]);

		// 2️⃣ Zutaten verarbeiten
		$recipeIngredients = collect($request->input('recipe_ingredients', []))
			->mapWithKeys(function ($item) {
				$ingredientValue = trim((string) ($item['ingredient_id'] ?? ''));
				if ($ingredientValue === '') {
					return [];
				}

				$quantity = $item['quantity'] ?? null;
				$unit = $item['unit'] ?? 'cl';

				if (Str::isUuid($ingredientValue)) {
					$ingredient = Ingredient::find($ingredientValue);
				} else {
					// Case-insensitive prüfen, aber Originalname beibehalten
					$existing = Ingredient::whereRaw('LOWER(name) = ?', [strtolower($ingredientValue)])->first();

					if ($existing) {
						$ingredient = $existing;
					} else {
						$ingredient = Ingredient::create([
							'name' => trim($ingredientValue),
							'user_id' => Auth::id(),
						]);
					}
				}

				return $ingredient
					? [$ingredient->id => ['quantity' => $quantity, 'unit' => $unit]]
					: [];
			})
			->toArray();

		$recipe->ingredients()->sync($recipeIngredients);

		// 3️⃣ Pending-Uploads zuordnen
		if ($request->filled('pending_key')) {
			$pendingKey = (string) $request->input('pending_key');
			$collection = 'recipe_images';
			$pendingMedia = Media::where('pending_key', $pendingKey)->get();

			if ($pendingMedia->isNotEmpty()) {
				$maxPosition = $recipe->media()
					->wherePivot('collection', $collection)
					->max('position');

				$posStart = is_null($maxPosition) ? 0 : $maxPosition + 1;

				foreach ($pendingMedia as $offset => $m) {
					$recipe->media()->attach($m->id, [
						'collection' => $collection,
						'is_primary' => false,
						'position'   => $posStart + $offset,
					]);
					$m->update(['pending_key' => null]);
				}
			}
		}

		// 4️⃣ Primäres Bild setzen
		$this->setPrimaryMedia($recipe, $request->input('primary_media_id'));

		if ($recipe->status === 'draft') {
			// $recipe->user->notify(new RecipePublished($recipe));
			return redirect()
				->route('recipes.index', $recipe->slug)
				->with('success', 'Rezept als Entwurf gespeichert.');
		}
		return redirect()
			->route('recipes.show', $recipe->slug)
			->with('success', 'Rezept erfolgreich erstellt.');
	}

	/**
	 * Shows the edit form.
	 */
	public function edit(Recipe $recipe)
	{
		if ($recipe->user_id !== Auth::id()) {
			return Inertia::render('Recipes/NoEditAllowed');
		}

		$recipe->load([
			'ingredients' => fn($q) => $q
				->select('ingredients.id', 'ingredients.name')
				->withPivot(['quantity', 'unit'])->orderBy('quantity', 'desc'),
			'media',
			'category',
		]);

		return Inertia::render('Recipes/Edit', [
			'recipe'      => $recipe,
			'ingredients' => Ingredient::orderBy('name')->select('id', 'name')->get(),
		]);
	}

	/**
	 * Update the specified recipe.
	 */
	public function update(StoreRecipeRequest $request, Recipe $recipe)
	{
		$validated = $request->validated();

		if (config('app.debug')) {
			Log::info('Recipe update payload', [
				'recipe_id' => $recipe->id,
				'payload'   => $request->all(),
			]);
		}

		if ($request->has('slug')) {
			$validated['slug'] = Str::slug($request->input('slug'), '-', 'de');
		}

		$recipe->update($validated);

		// Zutaten synchronisieren
		if ($request->has('recipe_ingredients')) {
			$recipeIngredients = collect($request->input('recipe_ingredients', []))
				->mapWithKeys(function ($item) {
					$ingredientValue = trim((string) ($item['ingredient_id'] ?? ''));
					if ($ingredientValue === '') {
						return [];
					}

					$quantity = $item['quantity'] ?? null;
					$unit = $item['unit'] ?? 'g';

					if (Str::isUuid($ingredientValue)) {
						$ingredient = Ingredient::find($ingredientValue);
					} else {
						// Case-insensitive prüfen, aber Originalname beibehalten
						$existing = Ingredient::whereRaw('LOWER(name) = ?', [strtolower($ingredientValue)])->first();

						if ($existing) {
							$ingredient = $existing;
						} else {
							$ingredient = Ingredient::create([
								'name' => trim($ingredientValue),
								'user_id' => Auth::id(),
							]);
						}
					}

					return $ingredient
						? [$ingredient->id => ['quantity' => $quantity, 'unit' => $unit]]
						: [];
				})
				->toArray();

			$recipe->ingredients()->sync($recipeIngredients);
		}

		// Primäres Bild
		$this->setPrimaryMedia($recipe, $request->input('primary_media_id'));

		$recipe->refresh();

		return redirect()
			->route('recipes.index', $recipe->slug)
			->with('success', 'Rezept erfolgreich aktualisiert.');
	}

	/**
	 * Destroy the specified recipe.
	 *
	 * @param  Recipe $recipe
	 *
	 * @return \Illuminate\Http\RedirectResponse
	 *
	 * @throws \Illuminate\Auth\Access\AuthorizationException
	 */
	public function destroy(Recipe $recipe)
	{
		if ($recipe->user_id !== Auth::id()) {
			abort(403, 'Nicht autorisiert.');
		}

		if ($recipe->image) {
			Storage::disk('public')->delete($recipe->image);
		}

		$recipe->delete();

		// Hole die vorherige URL
		$previousUrl = url()->previous();

		// URL der gelöschten Show-Seite
		$recipeShowUrl = route('recipes.show', $recipe->id);

		// Prüfe, ob der User gerade auf der Show-Seite war
		if ($previousUrl === $recipeShowUrl) {
			return redirect()
				->route('recipes.index')
				->with('success', 'Rezept erfolgreich gelöscht.');
		}

		// Wenn nicht, zurück zur vorherigen Seite
		return redirect($previousUrl)
			->with('success', 'Rezept erfolgreich gelöscht.');
	}

	/**
	 * Toggle the publish status of a recipe.
	 *
	 * @param \Illuminate\Http\Request $request
	 * @param \App\Models\Recipe $recipe
	 * @return \Illuminate\Http\JsonResponse
	 */
	public function togglePublish(Request $request, Recipe $recipe)
	{
		// Optional: prüfen, ob der aktuell angemeldete User das Rezept bearbeiten darf
		if ($recipe->user_id !== Auth::id()) {
			return response()->json(['message' => 'Nicht autorisiert'], 403);
		}

		$status = $request->input('status');

		if (!in_array($status, ['draft', 'published'])) {
			return response()->json(['message' => 'Ungültiger Status'], 422);
		}

		$recipe->status = $status;
		$recipe->save();

		return response()->json([
			'message' => 'Status erfolgreich aktualisiert',
			'status' => $recipe->status
		]);
	}

	/**
	 * Return published recipe suggestions for the header search.
	 */
	public function suggestions(Request $request): JsonResponse
	{
		$validated = $request->validate([
			'search' => ['required', 'string', 'max:100'],
		]);
		$query = trim($validated['search']);

		if (Str::length($query) < 3) {
			return response()->json(['recipes' => []]);
		}

		$pattern = "%{$query}%";
		$recipes = Recipe::query()
			->select(['id', 'name', 'slug', 'punchline', 'description', 'category_id', 'created_at'])
			->where('status', 'published')
			->where(function (Builder $recipes) use ($pattern) {
				$recipes
					->where('name', 'LIKE', $pattern)
					->orWhere('punchline', 'LIKE', $pattern)
					->orWhere('description', 'LIKE', $pattern)
					->orWhereHas('category', fn(Builder $category) => $category->where('name', 'LIKE', $pattern));
			})
			->whereNotExists(function ($duplicates) {
				$duplicates
					->selectRaw('1')
					->from('recipes as duplicate')
					->where('duplicate.status', 'published')
					->whereColumn('duplicate.id', '<>', 'recipes.id')
					->whereColumn('duplicate.name', 'recipes.name')
					->whereColumn('duplicate.category_id', 'recipes.category_id')
					->where(function ($query) {
						$query
							->whereColumn('duplicate.punchline', 'recipes.punchline')
							->orWhere(function ($query) {
								$query->whereNull('duplicate.punchline')->whereNull('recipes.punchline');
							});
					})
					->where(function ($query) {
						$query
							->whereColumn('duplicate.description', 'recipes.description')
							->orWhere(function ($query) {
								$query->whereNull('duplicate.description')->whereNull('recipes.description');
							});
					})
					->where(function ($query) {
						$query
							->whereColumn('duplicate.created_at', '>', 'recipes.created_at')
							->orWhere(function ($query) {
								$query
									->whereColumn('duplicate.created_at', 'recipes.created_at')
									->whereColumn('duplicate.id', '>', 'recipes.id');
							});
					});
			})
			->with([
				'category:id,name,slug',
				'media:id,path',
			])
			->orderByRaw('CASE WHEN name LIKE ? THEN 0 ELSE 1 END', ["{$query}%"])
			->orderByDesc('created_at')
			->limit(6)
			->get()
			->map(function (Recipe $recipe) {
				$image = $recipe->media->first(fn(Media $media) => $media->pivot->is_primary)
					?? $recipe->media->first();

				return [
					'slug' => $recipe->slug,
					'name' => $recipe->name,
					'subtitle' => $recipe->punchline ?: $recipe->category?->name,
					'image' => $image?->url,
					'category' => $recipe->category
						? ['id' => $recipe->category->id, 'name' => $recipe->category->name]
						: null,
				];
			});

		return response()->json(['recipes' => $recipes]);
	}

	/**
	 * Search recipes by text or category.
	 */
	public function search(Request $request)
	{
		$query = trim($request->input('search', ''));

		if ($query === '') {
			return redirect()->route('recipes.index');
		}

		$category = Category::where('name', 'LIKE', "%{$query}%")->first();

		if ($category) {
			$recipes = Recipe::with(['media', 'category', 'user'])
				->where('category_id', $category->id)
				->where('status', 'published')
				->orderByDesc('created_at')
				->paginate(15);
		} else {
			$ids = method_exists(Recipe::class, 'search')
				? Recipe::search($query)->get()->pluck('id')
				: Recipe::query()
				->where('status', 'published')
				->where(function ($q) use ($query) {
					$q->where('name', 'LIKE', "%{$query}%")
						->orWhere('description', 'LIKE', "%{$query}%");
				})
				->pluck('id');

			$recipes = Recipe::with(['media', 'category', 'user'])
				->whereIn('id', $ids)
				->where('status', 'published')
				->orderByDesc('created_at')
				->paginate(15);
		}

		// Transform each item in the paginator using the RecipeResource
		$recipes->getCollection()->transform(function ($recipe) {
			return (new RecipeResource($recipe))->toArray(request());
		});

		return Inertia::render('Recipes/Search', [
			'recipes' => $recipes,
			'filters' => ['search' => $query],
		]);
	}

	public function showByCategoryRoot(Request $request)
	{
		return Inertia::render('Recipes/CategoryRoot');
	}

	/**
	 * Zeigt Rezepte einer bestimmten Kategorie anhand des Category-Slugs an.
	 */
	public function showByCategory(Category $category)
	{
		$recipes = Recipe::with([
			'ingredients' => fn($q) => $q->withPivot(['quantity', 'unit']),
			'media',
			'category',
			'user:id,name,avatar',
		])
			->withCount('comments')
			->where('status', 'published')
			->where('category_id', $category->id)
			->orderBy('created_at', 'desc')
			->paginate(25);

		// Transform each item in the paginator using the RecipeResource
		$recipes->getCollection()->transform(function ($recipe) {
			return (new RecipeResource($recipe))->toArray(request());
		});

		return Inertia::render('Recipes/Index', [
			'recipes' => $recipes,
			'currentCategory' => [
				'id' => $category->id,
				'name' => $category->name,
				'slug' => $category->slug,
			],
		]);
	}

	/**
	 * Sets primary media pivot correctly.
	 */
	private function setPrimaryMedia(Recipe $recipe, ?string $primaryId): void
	{
		if (!$primaryId) {
			return;
		}

		$mediaIds = $recipe->media()->pluck('media.id')->all();

		if (in_array($primaryId, $mediaIds)) {
			foreach ($mediaIds as $id) {
				$recipe->media()->updateExistingPivot($id, ['is_primary' => $id == $primaryId]);
			}
		}
	}

	/**
	 * Creates a duplicate of a given recipe and redirects the user to the edit page of the new recipe.
	 *
	 * The new recipe will have the same name as the original, but with "(Kopie)" appended to it.
	 * The new recipe will also have a new slug, which is the original slug with a random 6-character string appended to it.
	 * The new recipe will have a status of "draft", which means it is not publicly visible.
	 *
	 * @param Recipe $recipe The recipe to be duplicated.
	 * @return \Illuminate\Http\RedirectResponse
	 */
	public function duplicate(Recipe $recipe)
	{
		$newRecipe = $recipe->replicate();
		$newRecipe->slug = $recipe->slug . '-' . Str::random(6);
		$newRecipe->name = $recipe->name . ' (Kopie)';
		$newRecipe->status = 'draft'; // optional, um versehentliche Veröffentlichung zu vermeiden
		$newRecipe->push();

		return redirect()->route('recipes.edit', $newRecipe->slug)
			->with('success', 'Rezept wurde kopiert.');
	}

	/**
	 * Summary of pdf
	 * @param Recipe $recipe
	 * @param RecipePdfService $pdfService
	 * @return \Illuminate\Http\Response
	 */
	public function pdf(Recipe $recipe, RecipePdfService $pdfService)
	{
		if ($recipe->status !== 'published') {
			abort(404);
		}

		$recipe->load([
			'ingredients' => fn($q) => $q
				->withPivot(['quantity', 'unit'])
				->orderBy('quantity', 'desc'),
			'media',
		]);

		$primaryMedia = $recipe->media
			->firstWhere('pivot.is_primary', true);

		$recipeData = [
			'name' => $recipe->name,
			'slug' => $recipe->slug,
			'punchline' => $recipe->punchline,
			'description' => $recipe->description,
			'image' => $primaryMedia && Storage::disk($primaryMedia->disk ?: 'public')->exists($primaryMedia->path)
				? 'data:' . $primaryMedia->mime_type . ';base64,' . base64_encode(Storage::disk($primaryMedia->disk ?: 'public')->get($primaryMedia->path))
				: null,
			'preparation_time' => $recipe->preparation_time,
			'difficulty' => $recipe->difficulty,

			'ingredients' => $recipe->ingredients
				->map(fn($ingredient) => trim(implode(' ', array_filter([
					$ingredient->pivot->quantity,
					$ingredient->pivot->unit,
					$ingredient->name,
				]))))
				->values()
				->all(),

			'preparation_instructions' => $recipe->preparation_instructions,
		];

		$pdf = $pdfService->render($recipeData);

		return response($pdf, 200, [
			'Content-Type' => 'application/pdf',
			'Content-Disposition' => 'inline; filename="' . Str::slug($recipe->name) . '.pdf"',
			// 'Content-Disposition' => 'attachment; filename="' . Str::slug($recipe->name) . '.pdf"',
		]);
	}

	/**
	 * Recipe by user
	 * @param User $user
	 * @return \Inertia\Response
	 */
	public function byUser(User $user)
	{
		$recipes = $user->recipes()
			->with([
				'ingredients' => fn($q) => $q->withPivot(['quantity', 'unit']),
				'media',
				'category',
				'user:id,name,avatar',
			])
			->withCount('comments')
			->where('status', 'published')
			->orderBy('created_at', 'desc')
			->paginate(25);

		$recipes->getCollection()->transform(function ($recipe) {
			return (new RecipeResource($recipe))->toArray(request());
		});

		return Inertia::render('Recipes/Index', [
			'recipes' => $recipes,
		]);
	}
}
