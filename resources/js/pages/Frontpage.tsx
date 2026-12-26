import { usePage } from '@inertiajs/react';

import FullWidthLayout from '@/layouts/FullWidthLayout';
import WelcomeBlock from '@/components/reusables/Blocks/WelcomeBlock';
import CategorySelectionBlock from '@/components/reusables/Blocks/CategorySelectionsBlock/Index';
import AuthTeaserBlock from '@/components/reusables/Blocks/AuthTeaserBlock';
import RecommendedRecipesBlock from '@/components/reusables/Blocks/RecommendedRecipesBlock';
import RecommendedCocktailsBlock from '@/components/reusables/Blocks/RecommendedCocktailsBlock';

import Seperator from '@/components/reusables/Seperator';
import StatsBlock from '@/components/reusables/Blocks/StatsBlock';

import FaqAccordeon from '@/components/reusables/FaqAccordeon';
import { SharedPageProps } from '@/types';

// Test, Test, Test

/**
 * The frontpage of the application.
 *
 * This page is the root route of the application and displays
 * content blocks or seperators.
 *
 * @return {JSX.Element} The frontpage component.
 */
export default function Frontpage() {
    const recommendedRecipes = usePage<SharedPageProps>().props.recipes.data;
    const recommendedCocktails = usePage<SharedPageProps>().props.cocktails.data;
    const totalRecipeCount = usePage<SharedPageProps>().props.totalRecipeCount;
    const totalIngredientCount = usePage<SharedPageProps>().props.totalIngredientCount;
    const totalCommentCount = usePage<SharedPageProps>().props.totalCommentCount;
    return (
        <FullWidthLayout
            title="Willkommen"
            showTitle={false}
            description="Willkommen auf Toby's Rezeptbuch. Was darf's sein? Hier gibt es leckere Rezepte aller Art für jeden Anlass und für jede Tageszeit. Vorspeisen, Hauptgerichte, Nachtisch, Cocktails sowie Backrezepte und Snacks. Schau' mal rein."
        >
            <WelcomeBlock className="mt-6" />
            <CategorySelectionBlock className="my-6 sm:my-10 md:my-16 lg:my-20" />
            <RecommendedRecipesBlock recipes={recommendedRecipes} />
            <Seperator style="journal" margin="my-6 sm:my-8 md:my-10 lg:my-12" />
            <AuthTeaserBlock />
            <Seperator style="cocktail" margin="my-6 sm:my-8 md:my-10 lg:my-12" />
            <RecommendedCocktailsBlock recipes={recommendedCocktails} />
            <Seperator margin="my-6 sm:my-8 md:my-10 lg:my-12" />
            <StatsBlock totalRecipeCount={totalRecipeCount} totalIngredientCount={totalIngredientCount} totalCommentCount={totalCommentCount} className="asd" />
            <Seperator style="question-mark" margin="my-6 sm:my-8 md:my-10 lg:my-12" />
            <FaqAccordeon isExtendet={false} />
        </FullWidthLayout>
    );
}
