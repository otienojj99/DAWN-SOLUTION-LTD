import type { HeroProduct } from '@/types/hero';

export interface HeroSlideContent {
    eyebrow: string;
    headline: string;
    headlineHighlight: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
}

/**
 * Generates hero copy from product data. The eyebrow comes from the product's
 * promotion state, so "Flash Sale" products get flash-sale copy and bundles
 * get bundle copy — no manual slide data needed.
 */
export function heroContentFor(product: HeroProduct): HeroSlideContent {
    const ctaHref = `/shop/products/${product.slug}`;
    const discount = product.discountPercent;
    const brand = product.brand;

    if (product.isBundle) {
        const savings =
            product.oldPrice && product.oldPrice > product.price
                ? `Save KSh ${(product.oldPrice - product.price).toLocaleString('en-KE')}`
                : 'Bundled and priced to move';
        return {
            eyebrow: 'Bundle Deal',
            headline: 'Save More',
            headlineHighlight: 'Together.',
            description: `${product.name} — ${savings}.`,
            ctaLabel: 'Shop Bundle',
            ctaHref,
        };
    }

    if (product.promotionKind === 'clearance') {
        return {
            eyebrow: 'Clearance',
            headline: discount ? `${discount}% Off —` : 'Last Chance —',
            headlineHighlight: 'Clearance.',
            description: `${product.name} while stock lasts.`,
            ctaLabel: 'Shop Clearance',
            ctaHref,
        };
    }

    if (product.promotionKind === 'flash_sale') {
        return {
            eyebrow: 'Flash Sale',
            headline: 'Limited Time —',
            headlineHighlight: discount ? `${discount}% Off.` : 'Save Big.',
            description: `${product.name} at its lowest price this week.`,
            ctaLabel: 'Grab the Deal',
            ctaHref,
        };
    }

    if (product.promotionKind === 'seasonal') {
        return {
            eyebrow: 'Seasonal Sale',
            headline: 'Festive Savings —',
            headlineHighlight: 'On Now.',
            description: `${product.name} — part of our festive season sale.`,
            ctaLabel: 'Shop the Sale',
            ctaHref,
        };
    }

    if (product.promotionKind === 'discount') {
        return {
            eyebrow: 'On Sale',
            headline: discount ? `Save ${discount}%` : 'Special Offer',
            headlineHighlight: 'Today.',
            description: `${product.name} at a special price.`,
            ctaLabel: 'Shop Now',
            ctaHref,
        };
    }

    if (product.bestSeller) {
        return {
            eyebrow: 'Best Seller',
            headline: 'Top Pick —',
            headlineHighlight: `${brand}.`,
            description: `${product.name} — one of our most popular products.`,
            ctaLabel: 'Shop Now',
            ctaHref,
        };
    }

    return {
        eyebrow: product.eyebrow,
        headline: brand,
        headlineHighlight: 'Exclusive.',
        description: `${product.name} from our curated selection.`,
        ctaLabel: 'View Product',
        ctaHref,
    };
}