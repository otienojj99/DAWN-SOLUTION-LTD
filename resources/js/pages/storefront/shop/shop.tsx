import { HeroSection, QuickCategoryStrip } from '@/components/hero';
import {ShopPage} from '@/components/shop/ShopPage';

import { PromoBannerSlider } from '@/components/shop-extras/PromoBannerSlider';
import { ServicesSection } from '@/components/shop-extras/ServicesSection';
import {StorefrontLayout} from '@/layouts/storefront/storefront-layout';
import type { Product, ActiveFilter } from '@/types/product';
import type { CategoryNode } from '@/types/shop';
import { ShopBanner } from '@/types/banner';

// import { brands } from '@/data/brands';

type Props = {
    products: Product[];
    tree: CategoryNode[];
    banners: ShopBanner[];
    initialPath?: string[];
    initialSearch?: string;
    activeFilter: ActiveFilter;
    
};


export default function Home({products, tree, banners, initialPath = [], initialSearch = '', activeFilter}: Props) {
    return (
        <>
        {activeFilter && (
                <section className="bg-primary text-primary-foreground">
                    <div className="mx-auto max-w-[1400px] px-4 md:px-10 py-10">
                        <h1 className="font-display text-3xl font-semibold">
                            {activeFilter.label}
                        </h1>
                        {activeFilter.description && (
                            <p className="mt-1 opacity-90">{activeFilter.description}</p>
                        )}
                        <p className="mt-3 text-sm opacity-75">
                            {products.length} product{products.length === 1 ? '' : 's'}
                        </p>
                    </div>
                </section>
            )}
                <ShopPage initialPath={initialPath} initialSearch={initialSearch} products={products as any} tree={tree} />

                  <PromoBannerSlider banners={banners} />
                  <ServicesSection />
           
            <QuickCategoryStrip />

          
        </>
    )
}

Home.layout = (page: React.ReactNode) => <StorefrontLayout>{page}</StorefrontLayout>;