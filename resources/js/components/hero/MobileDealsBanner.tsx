import { ArrowRight, Flame } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { heroContentFor } from '@/lib/hero';
import type { HeroProduct } from '@/types/hero';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { formatPrice } from '@/lib/format';
import { discounts } from '@/routes/shop/products';

const AUTOPLAY_MS = 5000;

interface MobileDealsBannerProps {
    products: HeroProduct[];
}

export function MobileDealsBanner({ products }: MobileDealsBannerProps) {
    const trackRef = useRef<HTMLUListElement>(null);
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const reduced = usePrefersReducedMotion();

    const goTo = useCallback((index: number) => {
        const track = trackRef.current;
        if (!track) return;
        track.scrollTo({ left: index * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
    }, [reduced]);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;
        const onScroll = () => setActive(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)));
        track.addEventListener('scroll', onScroll, { passive: true });
        return () => track.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (paused || reduced || products.length < 2) return;
        const id = setInterval(() => goTo((active + 1) % products.length), AUTOPLAY_MS);
        return () => clearInterval(id);
    }, [paused, reduced, products.length, active, goTo]);

    if (products.length === 0) return null;

    return (
        <section aria-label="Today's deals" className="bg-[#F4F5F7] pb-3 pt-3 md:hidden">
            <div className="mb-2 flex items-center justify-between px-4">
                <h2 className="flex items-center gap-1.5 text-[16px] font-extrabold text-[#152B4D]">
                    <Flame className="h-4 w-4 text-[#E5484D]" aria-hidden="true" />
                    Today's Deals
                </h2>
                <a href={discounts.url()} className="inline-flex items-center gap-1 text-[13px] font-bold text-[#325A96]">
                    View All
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
            </div>

            <div
                role="region"
                aria-roledescription="carousel"
                aria-label="Deals carousel"
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
                onTouchStart={() => setPaused(true)}
                onTouchEnd={() => setPaused(false)}
            >
                <ul ref={trackRef} className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden">
                    {products.map((product, index) => {
                        const content = heroContentFor(product);
                        const percent = product.discountPercent;
                        const label = content.eyebrow;

                        return (
                            <li key={product.id} className="w-full shrink-0 snap-center px-4" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${products.length}`}>
                                <a
                                    href={content.ctaHref}
                                    className="relative flex h-[300px] flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-[#152B4D] via-[#1D3A64] to-[#325A96] p-4 text-white shadow-[0_8px_22px_rgba(21,43,77,0.25)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAB40A]"
                                >
                                    <span aria-hidden="true" className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#FAB40A]/15 blur-2xl" />
                                    <div className="relative flex items-start justify-between gap-2">
                                        <span className="rounded-full bg-[#FAB40A] px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-wide text-[#152B4D]">
                                            {label}
                                        </span>
                                        {percent !== null && percent > 0 && (
                                            <span className="rounded-full bg-[#E5484D] px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-wide text-white">
                                                Save {percent}%
                                            </span>
                                        )}
                                    </div>

                                    <div className="relative flex min-h-0 flex-1 items-center justify-center py-2">
                                        {product.image ? (
                                            <img
                                                src={product.image}
                                                alt=""
                                                loading={index === 0 ? 'eager' : 'lazy'}
                                                className="max-h-full max-w-full rounded-lg object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]"
                                            />
                                        ) : (
                                            <div className="flex h-32 w-32 items-center justify-center rounded-lg bg-white/10 text-xs text-white/60">
                                                No image
                                            </div>
                                        )}
                                    </div>

                                    <div className="relative">
                                        <p className="text-[11px] font-bold uppercase tracking-wide text-white/60">
                                            {product.brand}
                                        </p>
                                        <h3 className="line-clamp-1 text-[15.5px] font-extrabold leading-snug">
                                            {product.name}
                                        </h3>
                                        <p className="mt-1 flex flex-wrap items-baseline gap-x-2.5">
                                            <span className="text-[21px] font-extrabold text-[#FAB40A]">
                                                {formatPrice(product.price, 'KES')}
                                            </span>
                                            {product.oldPrice && product.oldPrice > product.price && (
                                                <span className="text-[13px] text-white/60 line-through">
                                                    {formatPrice(product.oldPrice, 'KES')}
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </div>

            {products.length > 1 && (
                <div className="mt-2.5 flex justify-center gap-1.5" role="group" aria-label="Choose slide">
                    {products.map((product, index) => (
                        <button
                            key={product.id}
                            type="button"
                            onClick={() => goTo(index)}
                            aria-label={`Show slide ${index + 1}`}
                            aria-current={active === index}
                            className={`h-2 rounded-full transition-all motion-reduce:transition-none ${active === index ? 'w-6 bg-[#325A96]' : 'w-2 bg-[#C8CED8]'}`}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}