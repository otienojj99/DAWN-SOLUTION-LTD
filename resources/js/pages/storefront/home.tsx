import { HeroSection, MobileDealsBanner, QuickCategoryStrip } from '@/components/hero';
import { PromoSection } from '@/components/promotion';
import type { PromoOffer } from '@/types/promo';
import type { Product } from '@/types/product';
import {StorefrontLayout} from '@/layouts/storefront/storefront-layout';
import type { Category } from '@/types/category';
import type { ShopCategory } from '@/types/category';
import { ShopByCategory } from '@/components/category/ShopByCategory';
import { BestSellersSection } from '@/components/products/BestSellersSection';
import { BrandStrip } from '@/components/brands/BrandStrip';
import {UseCaseSection } from '@/components/collections/UseCaseSection';
import type { Brand } from '@/types/brand';
import type { UseCase } from '@/types/collection';
import { DealsSection } from '@/components/deals';
// import { deals, dealsSectionMeta } from '@/data/deals';
import type { Deal,  DealsCampaign } from '@/types/deal';
import { NewsletterQuoteSection} from '@/components/cta/NewsletterQuoteSection';
import { api } from '@/lib/api';
import type { QuoteRequest } from '@/types/forms';
import { HeroProduct } from '@/types/hero';

// import { brands } from '@/data/brands';

type Props = {
    promoOffers: PromoOffer[];
    // categoryTree: Category[];
    shopCategories: ShopCategory[];

    bestSellers: Product[];

    brands: Brand[];
    useCases: UseCase[];
    deals: Deal[];
    dealsCampaign: DealsCampaign | null;
    heroProducts: HeroProduct[];
};


export default function Home({ promoOffers, shopCategories, bestSellers, brands, useCases, deals, dealsCampaign, heroProducts }: Props) {

  
    async function handleSubscribe(email: string): Promise<void> {
        await api.post('/newsletter/subscribe', { email });
    }

    async function handleRequestQuote(request: QuoteRequest): Promise<void> {
        await api.post('/quote-requests', request);
    }
    return (
        < >
                 <MobileDealsBanner products={heroProducts} />
                <div className="hidden md:block"> 
                    <HeroSection products={heroProducts} />
                </div>
               
                <QuickCategoryStrip />
                <PromoSection offers={promoOffers} />
                <ShopByCategory categories={shopCategories}/>
                <BestSellersSection  products={bestSellers}/>
                <BrandStrip  brands={brands}/>
               <UseCaseSection
                   title="Shop by Use Case"
                   description="Find the right products for the way you work and live."
                   useCases={useCases}
               />
               {dealsCampaign && deals.length > 0 && (
                <DealsSection deals={deals} campaign={dealsCampaign} />
              )}
            

                <NewsletterQuoteSection
                onSubscribe={handleSubscribe}
                    onRequestQuote={handleRequestQuote}
               />

        </>
    )
}

Home.layout = StorefrontLayout;