import { Recipe } from '@/types/Recipe';
import Seperator from '@/components/reusables/Seperator';
import { cn } from '@/lib/utils';

interface PreparationInstructionsProps {
    recipe: Recipe;
    className?: string;
}

/**
 * Displays the preparation instructions for a recipe.
 *
 * @param {PreparationInstructionsProps} props
 * @param {Recipe} props.recipe - The recipe to display instructions for.
 * @param {className} props.className - A class name to apply to the component.
 * @returns {JSX.Element} - The rendered component.
 */
export default function PreparationInstructions({
    recipe,
    className,
}: PreparationInstructionsProps) {
    if (!recipe.preparation_instructions) return null;

    return (
        <>
            <Seperator style="whisk" margin="my-6 sm:my-8 md:my-10 lg:my-12" />
            <div className={cn('flex mb-2 sm:mb-5', className)}>
                <div className="w-full max-w-4xl mx-auto flex flex-col gap-2">
                    <h4 className="font-medium text-xl">Zubereitung</h4>
                    <div className="flex flex-col gap-2 whitespace-pre-line">
                        <p>{recipe.preparation_instructions}</p>
                    </div>
                </div>
            </div>
        </>
    );
}
