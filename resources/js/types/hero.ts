import type { ProductSpec } from '@/types/product';

export type HeroPromotionKind =
    | 'discount'
    | 'clearance'
    | 'flash_sale'
    | 'seasonal'
    | 'bundle';

export interface HeroProduct {
    id: string;
    slug: string;
    name: string;
    brand: string;
    category: string;
    image: string | null;
    price: number;
    oldPrice: number | null;
    currency: string;
    inStock: boolean;
    stockCount: number;
    bestSeller: boolean;
    badge: { label: string; color: string } | null;
    specs: ProductSpec[];
    discountPercent: number | null;
    promotionKind: HeroPromotionKind | null;
    promotionLabel: string | null;
    isBundle: boolean;
    eyebrow: string;
}