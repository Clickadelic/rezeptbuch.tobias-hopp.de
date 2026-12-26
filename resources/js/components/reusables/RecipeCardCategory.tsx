import { LuUtensilsCrossed } from 'react-icons/lu';
import { Recipe } from '@/types/Recipe';
import { CategoryIconMap } from '@/lib/icon-map';
import { cn } from '@/lib/utils';

interface RecipeCardCategoryProps {
    recipe: Recipe;
    className?: string;
}

export default function RecipeCardCategory({ recipe, className }: RecipeCardCategoryProps) {
	const categoryLink = `/rezepte/kategorie/${recipe?.category?.slug}`;
    return (
        <div className={cn('flex gap-2', className)}>
			<a href={categoryLink} className="text-gray-800 dark:text-gray-200 flex gap-2 hover:text-primary" title={`Zur Kategorie ${recipe?.category?.name ?? 'Nicht kategorisiert'}`} aria-label={`Zur Kategorie ${recipe?.category?.name ?? 'Nicht kategorisiert'}`}>
            {recipe && recipe.category && (
                <span className="text-primary">
                    {CategoryIconMap[recipe.category.slug ?? ''] ?? (
                        <LuUtensilsCrossed className="size-4 text-primary" />
                    )}
                </span>
            )}
                {recipe?.category?.name ?? 'Nicht kategorisiert'}
            </a>
        </div>
    );
}
