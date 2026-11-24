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
    /** 'business', 'enterprise', 'education', 'gaming' or 'lifestyle'. */
    slug: string;
    /** Category slugs after the page URL, e.g. ['laptops', 'dell'] for /business/laptops/dell. */
    categoryPath?: string[];
    /** `location.search` from the request. */
    initialSearch?: string;
    /** Whole catalogue; the page keeps only products labelled with this use case. */
    products?: ShopProduct[];
    tree?: CategoryNode[];
    /** Page copy; defaults to data/use-case-pages.ts. */
    pages?: UseCasePageContent[];
    onAddToCart?: (product: Product) => void;
    onToggleWishlist?: (product: Product, wishlisted: boolean) => void;
}

const LIST_ID = 'products';

/**
 * A collection landing page such as /business: hero, reasons to buy, then
 * the normal shop list (filters, sort, pagination, category sidebar) showing
 * only the products labelled for this audience, then a call to action.
 * Category and filter URLs stay under the page (/business/laptops?brand[]=Dell).
 */
export function UseCasePage({ slug, categoryPath = [], initialSearch = '', products = shopProducts, tree = shopTree, pages = useCasePages, onAddToCart, onToggleWishlist }: UseCasePageProps) {
    const content = pages.find((p) => p.id === slug) ?? getUseCasePage(slug);
    const scoped = useMemo(() => products.filter((p) => p.useCases?.includes(slug)), [products, slug]);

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
            <UseCaseHero content={content} productCount={scoped.length} listId={LIST_ID} />
            <UseCaseBenefits content={content} />
            <div id={LIST_ID} className="scroll-mt-2">
                <ShopPage
                    products={scoped}
                    tree={tree}
                    initialPath={categoryPath}
                    initialSearch={initialSearch}
                    basePath={`/${content.id}`}
                    rootLabel={content.title}
                    rootHeading={content.shopHeading}
                    rootDescription={content.shopDescription}
                    headingLevel={2}
                    titleSuffix={`${content.title} | Dawn Solution`}
                    onAddToCart={onAddToCart}
                    onToggleWishlist={onToggleWishlist}
                />
            </div>
            <UseCaseClosing content={content} others={pages.filter((p) => p.id !== content.id)} />
        </>
    );
}
