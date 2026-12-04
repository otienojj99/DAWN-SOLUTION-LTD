import type { UtilityLink } from '@/types/navigation';
import { show as showUseCase } from '@/routes/shop/use-cases';

/**
 * Left-hand group of the utility bar — answers "who is this for?".
 * The audience pages are served by the shop-by use-case route.
 */
export const utilityLinks: UtilityLink[] = [
    { label: 'For Business', href: showUseCase.url({ slug: 'for-business' }) },
    { label: 'Enterprise', href: showUseCase.url({ slug: 'enterprise' }) },
    { label: 'Education', href: showUseCase.url({ slug: 'education' }) },
    { label: 'Gaming', href: showUseCase.url({ slug: 'gaming' }) },
    { label: 'Lifestyle', href: showUseCase.url({ slug: 'lifestyle' }) },
];
