import type { UtilityLink } from '@/types/navigation';
import { bestDeals, clearance, discounts, newArrivals } from '@/routes/shop/products';

/**
 * Right-hand group of the utility bar — answers "what's the best offer
 * right now?". `emphasis: true` gets the small gold "hot" dot treatment.
 */
export const promotionalLinks: UtilityLink[] = [
    { label: 'Clearance Sale', href: clearance.url(), emphasis: true },
    { label: 'New Arrivals',   href: newArrivals.url() },
    { label: 'Discounts',      href: discounts.url() },
    { label: 'Best Deals',     href: bestDeals.url(), emphasis: true },
];
