import { ArrowRight, ShieldCheck } from 'lucide-react';
import { ShopPage } from '@/components/shop';
import type { CategoryNode, ShopProduct } from '@/types/shop';

type BrandInfo = {
    id: number;
    name: string;
    slug: string;
    logoUrl: string | null;
    website: string | null;
    description: string | null;
    tagline: string;
};

interface BrandPageProps {
    brand: BrandInfo;
    products: ShopProduct[];
    tree: CategoryNode[];
    categoryPath?: string[];
    initialSearch?: string;
}

function BrandMark({ logoUrl, name }: { logoUrl: string | null; name: string }) {
    return (
        <div className="flex h-16 min-w-[120px] items-center justify-center rounded-xl bg-white px-5 shadow-[0_6px_18px_rgba(0,0,0,0.25)] sm:h-20 sm:min-w-[150px]">
            {logoUrl ? (
                <img
                    src={logoUrl}
                    alt={name}
                    onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                        (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'block';
                    }}
                    className="h-9 w-auto max-w-[130px] object-contain sm:h-11"
                />
            ) : null}
            <span
                className={`text-[20px] font-extrabold tracking-wide text-[#152B4D] ${logoUrl ? 'hidden' : ''}`}
            >
                {name}
            </span>
        </div>
    );
}

export function BrandPage({
    brand,
    products,
    tree,
    categoryPath = [],
    initialSearch = '',
}: BrandPageProps) {
    // Product types this brand carries — as quick text under the hero
    const types = tree
        .map((node) => ({
            label: node.label,
            count: products.filter((p) => p.categoryPath[0] === node.slug).length,
        }))
        .filter((t) => t.count > 0);

    return (
        <>
            <section aria-labelledby="brand-title" className="relative isolate overflow-hidden bg-[#0F2240] text-white">
                <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.06] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:44px_44px] [-webkit-mask-image:linear-gradient(to_right,black,transparent_80%)] [mask-image:linear-gradient(to_right,black,transparent_80%)]" />
                <div aria-hidden="true" className="absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-[#325A96]/50 blur-3xl" />
                <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:gap-8 sm:px-6 md:py-10">
                    <BrandMark logoUrl={brand.logoUrl} name={brand.name} />
                    <div className="min-w-0 flex-1">
                        <p className="mb-1 flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-[#FAB40A]">
                            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            Authorised reseller
                        </p>
                        <h1 id="brand-title" className="text-[28px] font-extrabold leading-tight md:text-[36px]">
                            {brand.name}
                        </h1>
                        <p className="mt-1 max-w-[620px] text-[14.5px] leading-relaxed text-white/75">
                            {brand.tagline}
                        </p>
                    </div>
                    <div className="flex flex-col items-start gap-2 sm:items-end">
                        <span className="rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-[13px] font-bold">
                            {products.length} product{products.length === 1 ? '' : 's'}
                        </span>
                        {types.length > 0 && (
                            <span className="text-[12px] text-white/60">
                                {types.map((t) => `${t.label} ${t.count}`).join(' · ')}
                            </span>
                        )}
                    </div>
                </div>
            </section>

            {products.length === 0 ? (
                <div className="bg-[#F4F5F7]">
                    <div className="mx-auto max-w-[1280px] px-4 py-16 text-center sm:px-6">
                        <h2 className="mb-2 text-xl font-extrabold text-[#152B4D]">
                            No {brand.name} products in stock right now
                        </h2>
                        <p className="mb-6 text-[14px] text-[#5B6470]">
                            Ask us and we can source it, or browse what we have.
                        </p>
                        <a href="/shop" className="inline-flex items-center gap-2 rounded-lg bg-[#325A96] px-5 py-2.5 text-[14px] font-bold text-white hover:bg-[#FAB40A] hover:text-[#152B4D]">
                            Browse all products
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                    </div>
                </div>
            ) : (
                <ShopPage
                    products={products}
                    tree={tree}
                    initialPath={categoryPath}
                    initialSearch={initialSearch}
                />
            )}
        </>
    );
}