/**
 * Slides for the phone-only deals banner at the top of the homepage. Each
 * slide points at a real product (data/products.ts), and the price, old
 * price and "Save N%" come from that product, so the banner can never show
 * a price the product page doesn't. A product with an `oldPrice` shows the
 * old price crossed out, the new price and a "Save N%" tag; one without just
 * shows its price.
 *
 * `label` is the ribbon text: "Seasonal Sale", "Black Friday", "Bundle Deal",
 * "Clearance"... Change it per campaign. In Laravel, build this list from
 * products flagged for the banner and return it as the `mobileDeals` prop.
 */
export interface MobileDealSlide {
    id: string;
    label: string;
    productId: string;
}

export const mobileDealsHeading = 'Hot Deals';
export const mobileDealsViewAll = { label: 'View all', href: '/shop?sale=1' };

export const mobileDealSlides: MobileDealSlide[] = [
    { id: 'md-thinkpad', label: 'Seasonal Sale', productId: 'lenovo-thinkpad-e14' },
    { id: 'md-pavilion', label: 'Best Deal', productId: 'hp-pavilion-gaming-15' },
    { id: 'md-ultrasharp', label: 'Clearance', productId: 'dell-ultrasharp-27-4k' },
];
