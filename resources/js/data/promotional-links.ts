import type { UtilityLink } from '@/types/navigation';

/**
 * Right-hand group of the utility bar — answers "what's the best offer
 * right now?". `emphasis: true` gets the small gold "hot" dot treatment.
 */
export const promotionalLinks: UtilityLink[] = [
    { label: 'Clearance Sale', href: '/shop?promotion=clearance', emphasis: true },
    { label: 'New Arrivals',   href: '/shop?new=1' },
    { label: 'Discounts',      href: '/shop?promotion=discount' },
    { label: 'Best Deals',     href: '/shop?type=bundle', emphasis: true },
];
