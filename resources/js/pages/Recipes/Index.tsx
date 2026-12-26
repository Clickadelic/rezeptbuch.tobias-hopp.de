import { usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';

import FullWidthLayout from '@/layouts/FullWidthLayout';
import AdvancedRecipeCard from '@/components/reusables/AdvancedRecipeCard';
import Pagination from '@/components/reusables/Pagination';

import { TbSalad } from 'react-icons/tb';
import { PiCookingPot } from 'react-icons/pi';
import { RiCake3Line } from 'react-icons/ri';
import { LiaCocktailSolid } from 'react-icons/lia';
import { GiCakeSlice, GiCook, GiCrystalBars } from 'react-icons/gi';
import { RiResetLeftFill } from 'react-icons/ri';

import { SharedPageProps } from '@/types';
import { Recipe } from '@/types/Recipe';
import Seperator from '@/components/reusables/Seperator';
import { cn } from '@/lib/utils';

/**
 * Displays a list of all recipes in a grid layout using RecipeCard.
 * Data is fetched from Inertia page props in PagedData format.
 * @return {JSX.Element} The recipes page component.
 */
export default function Recipes() {
    const recipes = usePage<SharedPageProps>().props.recipes;
    // Sicherstellen, dass das 'data'-Array existiert und ein Array ist
    const recipeData = recipes?.data || [];
    const hasRecipes = recipeData.length > 0;

    return (
        <FullWidthLayout
            title="Rezepte"
            description="Alle Rezepte in der Übersicht. Hier findest Du jedes Rezept."
        >
            <div className="w-full grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-4 lg:gap-5 text-center">
                <Link
                    title="Zur Kategorie Vorspeisen"
                    className={cn(
                        'w-full text-gray-400 dark:text-white gap-2 cursor-default flex flex-col bg-gray-100 dark:bg-gray-900 rounded-lg border border-x-transparent border-t-transparent border-b-gray-200 dark:border-b-gray-700 justify-center items-center p-3 hover:cursor-pointer hover:border-primary hover:text-primary',
                        window.location.href.includes('vorspeise')
                            ? 'border-primary! text-primary!'
                            : '',
                    )}
                    href={route('recipes.byCategory', { category: 'vorspeise' })}
                >
                    <TbSalad className="size-6 text-primary" />
                    Vorspeisen
                </Link>
                <Link
                    title="Zur Kategorie Hauptgerichte"
                    className={cn(
                        'w-full text-gray-400 dark:text-white gap-2 cursor-default flex flex-col bg-gray-100 dark:bg-gray-900 rounded-lg border border-x-transparent border-t-transparent border-b-gray-200 dark:border-b-gray-700 justify-center items-center p-3 hover:cursor-pointer hover:border-primary hover:text-primary',
                        window.location.href.includes('hauptgericht')
                            ? 'border-primary! text-primary!'
                            : '',
                    )}
                    href={route('recipes.byCategory', { category: 'hauptgericht' })}
                >
                    <PiCookingPot className="size-6 text-primary!" />
                    Hauptgerichte
                </Link>
                <Link
                    title="Zur Kategorie Nachtisch"
                    className={cn(
                        'w-full text-gray-400 dark:text-white gap-2 cursor-default flex flex-col bg-gray-100 dark:bg-gray-900 rounded-lg border border-x-transparent border-t-transparent border-b-gray-200 dark:border-b-gray-700 justify-center items-center p-3 hover:cursor-pointer hover:border-primary hover:text-primary',
                        window.location.href.includes('nachtisch')
                            ? 'border-primary! text-primary!'
                            : '',
                    )}
                    href={route('recipes.byCategory', { category: 'nachtisch' })}
                >
                    <RiCake3Line className="size-6 text-primary" />
                    Nachtisch
                </Link>
                <Link
                    title="Zur Kategorie Cocktails"
                    className={cn(
                        'w-full text-gray-400 dark:text-white gap-2 cursor-default flex flex-col bg-gray-100 dark:bg-gray-900 rounded-lg border border-x-transparent border-t-transparent border-b-gray-200 dark:border-b-gray-700 justify-center items-center p-3 hover:cursor-pointer hover:border-primary hover:text-primary',
                        window.location.href.includes('cocktail')
                            ? 'border-primary! text-primary!'
                            : '',
                    )}
                    href={route('recipes.byCategory', { category: 'cocktail' })}
                >
                    <LiaCocktailSolid className="size-6 text-primary" />
                    Cocktails
                </Link>
                <Link
                    title="Zur Kategorie Backen"
                    className={cn(
                        'w-full text-gray-400 dark:text-white gap-2 cursor-default flex flex-col bg-gray-100 dark:bg-gray-900 rounded-lg border border-x-transparent border-t-transparent border-b-gray-200 dark:border-b-gray-700 justify-center items-center p-3 hover:cursor-pointer hover:border-primary hover:text-primary',
                        window.location.href.includes('backen')
                            ? 'border-primary! text-primary!'
                            : '',
                    )}
                    href={route('recipes.byCategory', { category: 'backen' })}
                >
                    <GiCakeSlice className="size-6 text-primary" />
                    Backen
                </Link>
                <Link
                    title="Zur Kategorie Snacks"
                    className={cn(
                        'w-full text-gray-400 dark:text-white gap-2 cursor-default flex flex-col bg-gray-100 dark:bg-gray-900 rounded-lg border border-x-transparent border-t-transparent border-b-gray-200 dark:border-b-gray-700 justify-center items-center p-3 hover:cursor-pointer hover:border-primary hover:text-primary',
                        window.location.href.includes('snack')
                            ? 'border-primary! text-primary!'
                            : '',
                    )}
                    href={route('recipes.byCategory', { category: 'snack' })}
                >
                    <GiCrystalBars className="size-6 text-primary" />
                    Snacks
                </Link>
            </div>
            <div className="w-full flex items-center justify-center mt-3">
                <Link
                    title="Zur Kategorie Alle Rezepte"
                    className="gap-2 mt-5 flex text-center hover:cursor-pointer hover:border-primary hover:text-primary"
                    href={route('recipes.index')}
                >
                    <RiResetLeftFill className="size-6 text-primary" />
                    Alle Rezepte
                </Link>
            </div>
            <Seperator margin="my-2 sm:my-3 md:my-4 lg:my-5" />
            {recipes && recipes.links && hasRecipes && (
                <Pagination links={recipes.links} className="mb-10" />
            )}
            {hasRecipes ? (
                <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6 md:gap-5">
                    {/* Iteration mit der gewünschten RecipeCard und korrektem 'key' */}
                    {recipeData.map((recipe: Recipe) => (
                        <li key={recipe.id}>
                            <AdvancedRecipeCard recipe={recipe} />
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="flex flex-col py-12">
                    <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">
                        Zurzeit sind keine Rezepte vorhanden.
                    </p>
                </div>
            )}

            {recipes && recipes.links && hasRecipes && (
                <Pagination links={recipes.links} className="mt-4 sm:mt-8 xl:mt-12" />
            )}
        </FullWidthLayout>
    );
}
