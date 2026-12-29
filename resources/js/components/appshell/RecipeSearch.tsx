import { Button } from '@/components/ui/button';
import { RiSearchLine } from 'react-icons/ri';
import { Link, router } from '@inertiajs/react';
import axios from 'axios';
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useBlurStore } from '@/stores/useBlurStore';

import RecipeCardIconSwitch from '@/components/reusables/RecipeCardIconSwitch';
import { Category } from '@/types/Category';

import { cn } from '@/lib/utils';

interface RecipeSuggestion {
    slug: string;
    name: string;
    subtitle: string | null;
    image: string | null;
    category: Pick<Category, 'id' | 'name'> | null;
}

export default function RecipeSearch() {
    const [isFocused, setIsFocused] = useState(false);
    const [query, setQuery] = useState('');
    const [recipes, setRecipes] = useState<RecipeSuggestion[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const searchRef = useRef<HTMLDivElement>(null);
    const { isBlurred } = useBlurStore();

    const blurred = isFocused || isBlurred;
    const normalizedQuery = query.trim();

    useEffect(() => {
        if (normalizedQuery.length < 3) {
            setRecipes([]);
            setIsLoading(false);
            setError(null);
            return;
        }

        setRecipes([]);
        setIsLoading(true);
        setError(null);

        const controller = new AbortController();
        const timeout = window.setTimeout(async () => {
            try {
                const response = await axios.get<{ recipes: RecipeSuggestion[] }>(
                    '/rezepte/suche/vorschlaege',
                    {
                        params: { search: normalizedQuery },
                        signal: controller.signal,
                    },
                );
                setRecipes(response.data.recipes);
                setActiveIndex(0);
            } catch (requestError) {
                if (!axios.isCancel(requestError)) {
                    setRecipes([]);
                    setError('Die Suche konnte nicht geladen werden.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        }, 250);

        return () => {
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [normalizedQuery]);

    useEffect(() => {
        const closeOnOutsideClick = (event: PointerEvent) => {
            if (event.target instanceof Node && !searchRef.current?.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('pointerdown', closeOnOutsideClick);
        return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
    }, []);

    const navigateToSearch = () => {
        if (normalizedQuery) {
            router.get(route('recipes.search'), { search: normalizedQuery });
        }
    };

    const selectRecipe = (recipe: RecipeSuggestion) => {
        setIsOpen(false);
        router.visit(route('recipes.show', { recipe: recipe.slug }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (recipes[activeIndex]) {
            selectRecipe(recipes[activeIndex]);
        } else {
            navigateToSearch();
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
            setIsOpen(false);
            return;
        }

        if (event.key === 'ArrowDown' && recipes.length > 0) {
            event.preventDefault();
            setActiveIndex((current) => (current + 1) % recipes.length);
        }

        if (event.key === 'ArrowUp' && recipes.length > 0) {
            event.preventDefault();
            setActiveIndex((current) => (current - 1 + recipes.length) % recipes.length);
        }
    };

    const showDropdown = isOpen && normalizedQuery.length >= 3;

    return (
        <div
            className={cn(
                "relative w-full bg-[url('../images/Rezeptbuch-Tobias-Hopp-Frontpage-Light.webp')] dark:bg-[url('../images/Rezeptbuch-Tobias-Hopp-Frontpage-Dark.webp')] bg-cover bg-center flex flex-col justify-center items-center",
            )}
        >
            <div
                className={cn(
                    'absolute top-0 left-0 right-0 bottom-0 w-full h-full bg-black/10 dark:bg-gray-800/30 transition-all duration-300 ease opacity-0 pointer-events-none',
                    blurred && 'backdrop-blur-sm opacity-100 pointer-events-auto',
                )}
            ></div>

            <div
                className={cn(
                    'relative shadow-sm lg:w-[28rem] bg-white/30 dark:bg-gray-800/30 backdrop-blur flex flex-col gap-1 p-1 rounded mx-4 my-12 sm:my-20 md:my-28 lg:my-32 xl:my-40',
                    showDropdown ? 'z-[60]' : 'z-20',
                )}
            >
                <div ref={searchRef}>
                    <form
                        method="GET"
                        action={route('recipes.search')}
                        onSubmit={handleSubmit}
                        role="search"
                        className="flex flex-row justify-end items-center bg-white dark:bg-gray-800 p-1 rounded gap-1"
                    >
						<label htmlFor="search" className="sr-only">Rezepte suchen</label>
                        <input
                            type="search"
                            name="search"
                            id="search"
                            value={query}
                            autoComplete="off"
                            maxLength={100}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setIsOpen(true);
                                setActiveIndex(0);
                                setRecipes([]);
                                setIsLoading(event.target.value.trim().length >= 3);
                                setError(null);
                            }}
                            onFocus={() => {
                                setIsFocused(true);
                                if (normalizedQuery.length >= 3) setIsOpen(true);
                            }}
                            onBlur={() => setIsFocused(false)}
                            onKeyDown={handleKeyDown}
                            aria-label="Rezepte suchen"
                            aria-autocomplete="list"
                            aria-controls="recipe-search-suggestions"
                            aria-expanded={showDropdown}
                            aria-activedescendant={
                                showDropdown && recipes[activeIndex]
                                    ? `recipe-search-suggestion-${activeIndex}`
                                    : undefined
                            }
                            className="w-full text-lg border-none rounded bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-primary"
                            placeholder="Was essen wir heute?"
                        />
                        <Button
                            type="submit"
                            className="bg-primary dark:bg-primary dark:text-gray-200 rounded border-none py-5.5 px-4"
                            aria-label="Rezept suchen"
                        >
                            <RiSearchLine className="size-7" />
                        </Button>
                    </form>

                    {showDropdown && (
                        <div
                            id="recipe-search-suggestions"
                            role="listbox"
                            aria-label="Rezeptvorschläge"
                            className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800"
                        >
                            {isLoading ? (
                                <p className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                                    Suche...
                                </p>
                            ) : error ? (
                                <p
                                    role="status"
                                    className="px-4 py-3 text-sm text-red-600 dark:text-red-400"
                                >
                                    {error}
                                </p>
                            ) : recipes.length === 0 ? (
                                <p
                                    role="status"
                                    className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300"
                                >
                                    Keine Rezepte gefunden.
                                </p>
                            ) : (
                                <ul>
                                    {recipes.map((recipe, index) => (
                                        <li key={recipe.slug}>
                                            <Link
                                                id={`recipe-search-suggestion-${index}`}
                                                href={route('recipes.show', {
                                                    recipe: recipe.slug,
                                                })}
                                                role="option"
                                                aria-selected={activeIndex === index}
                                                onMouseMove={() => setActiveIndex(index)}
                                                onClick={() => setIsOpen(false)}
                                                className={`flex items-center gap-3 px-3 py-2 transition-colors ${
                                                    activeIndex === index
                                                        ? 'bg-gray-100 dark:bg-gray-700'
                                                        : 'hover:bg-gray-50 dark:hover:bg-gray-700/70'
                                                }`}
                                            >
                                                <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-gray-100 dark:bg-gray-900">
                                                    {recipe.image ? (
                                                        <img
                                                            src={recipe.image}
                                                            alt=""
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <RecipeCardIconSwitch
                                                            recipe={{
                                                                category:
                                                                    recipe.category ?? undefined,
                                                            }}
                                                            iconColor="text-primary"
                                                        />
                                                    )}
                                                </span>
                                                <span className="min-w-0 text-left">
                                                    <span className="block truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                                                        {recipe.name}
                                                    </span>
                                                    {recipe.subtitle && (
                                                        <span className="block truncate text-xs text-gray-600 dark:text-gray-400">
                                                            {recipe.subtitle}
                                                        </span>
                                                    )}
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
