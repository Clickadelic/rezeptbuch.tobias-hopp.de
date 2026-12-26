import { cn } from '@/lib/utils';
import GridLinkItem from './GridLinkItem';
import { TbSalad } from 'react-icons/tb';
import { PiCookingPot } from 'react-icons/pi';
import { RiCake3Line } from 'react-icons/ri';
import { LiaCocktailSolid } from 'react-icons/lia';
import { GiCakeSlice, GiCrystalBars } from 'react-icons/gi';

interface CategorySelectiopnsBlockProps {
    className?: string;
}

/**
 * A component that displays a grid/block of categories with links to search for recipes that match that category.
 * The categories are hardcoded and are: Vorspeisen, Hauptgerichte, Nachtisch, Cocktails, Backen, and Snacks.
 */

export default function CategorySelectionsBlock({ className }: CategorySelectiopnsBlockProps) {
    return (
        <div className={cn('bg-gray-200 dark:bg-gray-700', className)}>
            <ul
                className={cn('grid grid-cols-2 lg:grid-cols-3 sm:gap-px')}
                aria-roledescription="navigation"
            >
                <li>
                    <GridLinkItem
                        icon={<TbSalad className="size-6 text-primary" />}
                        title="Vorspeisen"
                        punchline="für den kleinen Hunger"
                        buttonText="Zu den Vorspeisen"
                        href={route('recipes.byCategory', { category: 'vorspeise' })}
						aria-label="Zu den Vorspeisen"
                    />
                </li>
                <li>
                    <GridLinkItem
                        icon={<PiCookingPot className="size-6 text-primary" />}
                        title="Hauptgerichte"
                        punchline="für den großen Hunger"
                        buttonText="Zu den Hauptgerichten"
                        href={route('recipes.byCategory', { category: 'hauptgericht' })}
						aria-label="Zu den Hauptgerichten"
                    />
                </li>
                <li>
                    <GridLinkItem
                        icon={<RiCake3Line className="size-6 text-primary" />}
                        title="Nachtisch"
                        punchline="für ein süßes Ende"
                        buttonText="Zum Nachtisch"
                        href={route('recipes.byCategory', { category: 'nachtisch' })}
						aria-label="Zum Nachtisch"
                    />
                </li>
                <li>
                    <GridLinkItem
                        icon={<LiaCocktailSolid className="size-6 text-primary" />}
                        title="Cocktails"
                        punchline="für einen schönen Abend"
                        buttonText="Zu den Cocktails"
                        href={route('recipes.byCategory', { category: 'cocktail' })}
						aria-label="Zu den Cocktails"
                    />
                </li>
                <li>
                    <GridLinkItem
                        icon={<GiCakeSlice className="size-6 text-primary" />}
                        title="Backen"
                        punchline="für eine gute Zeit"
                        buttonText="Zum Backen"
                        href={route('recipes.byCategory', { category: 'backen' })}
						aria-label="Zum Backen"
                    />
                </li>
                <li>
                    <GridLinkItem
                        icon={<GiCrystalBars className="size-6 text-primary" />}
                        title="Snacks"
                        punchline="für zwischendurch"
                        buttonText="Zu den Snacks"
                        href={route('recipes.byCategory', { category: 'snack' })}
						aria-label="Zu den Snacks"
                    />
                </li>
            </ul>
        </div>
    );
}
