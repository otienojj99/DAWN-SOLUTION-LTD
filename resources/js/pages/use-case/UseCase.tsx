import { CommerceProvider } from '@/components/commerce';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/header';
import { UseCasePage } from '@/components/use-case';
// import { demoLogin, demoLogout } from './demo-handlers';

interface UseCaseProps {
    /** From the route: /business, /enterprise, /education, /gaming, /lifestyle. */
    slug: string;
    /** Category slugs after the page URL (/business/laptops/dell → ['laptops', 'dell']). */
    categoryPath?: string[];
    search?: string;
}

/**
 * One page serves all five collections. Route it with
 * `Route::get('/{slug}/{path?}', ...)->whereIn('slug', [...])->where('path', '.*')`
 * and render with the slug, the path and `$request->getQueryString()`.
 * The page lists products whose `useCases` contains the slug (set per product in
 * your admin), so labelling a product is all it takes for it to appear.
 */
export default function UseCase({ slug, categoryPath = [], search = '' }: UseCaseProps) {
    return (
        <CommerceProvider onLogin={demoLogin} onLogout={demoLogout}>
            <Header />
            <main>
                <UseCasePage slug={slug} categoryPath={categoryPath} initialSearch={search} />
            </main>
            <Footer />
        </CommerceProvider>
    );
}
