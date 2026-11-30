import { useMemo } from 'react';
import { ShopPage } from '@/components/shop';
import { shopProducts } from '@/data/shop-products';
import { shopTree } from '@/data/shop-tree';
import { getUseCasePage, useCasePages } from '@/data/use-case-pages';
import type { Product } from '@/types/product';
import type { UseCasePageContent } from '@/types/collection';
import type { CategoryNode, ShopProduct } from '@/types/shop';
import { UseCaseBenefits } from './UseCaseBenefits';
import { UseCaseClosing } from './UseCaseClosing';
import { UseCaseHero } from './UseCaseHero';

interface UseCasePageProps {
    slug: string;
    categoryPath?: string[];
    initialSearch?: string;
    products: ShopProduct[];    // ← required, no default
    tree: CategoryNode[];       // ← required, no default
    pages?: typeof useCasePages;
    onAddToCart?: (product: Product) => void;
    onToggleWishlist?: (product: Product, wishlisted: boolean) => void;
}

const LIST_ID = 'products';

function editorialSlug(slug: string): string {
    return slug === 'for-business' ? 'business' : slug;
}

/**
 * A collection landing page such as /business: hero, reasons to buy, then
 * the normal shop list (filters, sort, pagination, category sidebar) showing
 * only the products labelled for this audience, then a call to action.
 * Category and filter URLs stay under the page (/business/laptops?brand[]=Dell).
 */
export function UseCasePage({ slug,
    categoryPath = [],
    initialSearch = '',
    products,
    tree,
    pages = useCasePages,
    onAddToCart,
    onToggleWishlist,}: UseCasePageProps) {
    const contentSlug = editorialSlug(slug);
    const content = pages.find((p) => p.id === contentSlug) ?? getUseCasePage(contentSlug);
    // const scoped = useMemo(() => products.filter((p) => p.useCases?.includes(slug)), [products, slug]);

    if (!content) {
        return (
            <div className="mx-auto max-w-[1280px] px-4 py-20 text-center sm:px-6">
                <h1 className="mb-2 text-2xl font-extrabold text-[#152B4D]">Collection not found</h1>
                <p className="mb-6 text-[14px] text-[#5B6470]">That collection does not exist or has moved.</p>
                <a href="/shop" className="inline-block rounded-lg bg-[#325A96] px-5 py-2.5 text-[14px] font-bold text-white hover:bg-[#152B4D]">
                    Browse all products
                </a>
            </div>
        );
    }

    return (
          <>
            <UseCaseHero content={content} productCount={products.length} listId={LIST_ID} />
            <UseCaseBenefits content={content} />
            <div id={LIST_ID} className="scroll-mt-2">
                <ShopPage
                    products={products}
                    tree={tree}
                    initialPath={categoryPath}
                    initialSearch={initialSearch}
                    onAddToCart={onAddToCart}
                    onToggleWishlist={onToggleWishlist}
                />
            </div>
            <UseCaseClosing content={content} others={pages.filter((p) => p.id !== contentSlug)} />
        </>
    );
}
