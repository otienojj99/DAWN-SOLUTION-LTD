import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useScrollCarousel } from '@/hooks/useScrollCarousel';
import type { DealsSectionProps } from '@/types/deal';
import { CountdownTimer } from './CountdownTimer';
import { DealCard } from './DealCard';

const arrow =
    'absolute top-[42%] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#152B4D]/80 text-white shadow-lg backdrop-blur-sm transition-colors duration-200 hover:border-[#FAB40A] hover:bg-[#FAB40A] hover:text-[#152B4D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-0 md:flex';

export function DealsSection({ deals, campaign }: DealsSectionProps) {
    const { containerRef, canScrollPrev, canScrollNext, scrollPrev, scrollNext } =
        useScrollCarousel<HTMLUListElement>();

    if (deals.length === 0) return null;

    const scrollable = canScrollPrev || canScrollNext;

    return (
        <section
            aria-labelledby="deals-heading"
            className="relative isolate overflow-hidden bg-gradient-to-br from-[#152B4D] via-[#1D3A64] to-[#325A96]"
        >
            <div className="pointer-events-none absolute -left-24 -top-48 -z-10 h-[600px] w-[600px] rounded-full bg-[#E14B4B]/20 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-48 -right-24 -z-10 h-[600px] w-[600px] rounded-full bg-[#FAB40A]/15 blur-3xl" aria-hidden="true" />

            <div className="mx-auto max-w-[1400px] px-4 py-10 md:px-12 md:py-14">
                <div className="mb-7 flex flex-col gap-5 md:mb-8 md:flex-row md:items-end md:justify-between">
                    <div className="text-white">
                        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E14B4B] bg-[#E14B4B]/15 px-3.5 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.08em] text-[#FF8A8A]">
                            <span className="dsl-deal-pulse h-[7px] w-[7px] rounded-full bg-[#E14B4B]" aria-hidden="true" />
                            {campaign.badge}
                        </span>
                        <h2 id="deals-heading" className="mb-1.5 text-[24px] font-extrabold leading-tight md:text-[30px]">
                            {campaign.title}
                        </h2>
                        <p className="max-w-[520px] text-[13.5px] text-white/70">
                            {campaign.description}
                        </p>
                    </div>
                    <CountdownTimer endsAt={campaign.endsAt} />
                </div>

                <div className="relative">
                    {scrollable && (
                        <>
                            <button type="button" onClick={scrollPrev} disabled={!canScrollPrev} aria-label="Previous deals" className={`${arrow} -left-6`}>
                                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                            </button>
                            <button type="button" onClick={scrollNext} disabled={!canScrollNext} aria-label="Next deals" className={`${arrow} -right-6`}>
                                <ChevronRight className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </>
                    )}

                    <ul
                        ref={containerRef}
                        aria-label="Clearance deals"
                        tabIndex={0}
                        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-6 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [scroll-padding-inline:1rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:scroll-auto md:mx-0 md:gap-[18px] md:px-0 [&::-webkit-scrollbar]:hidden"
                    >
                        {deals.map((deal) => (
                            <li key={deal.id} className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-18px)/2)] lg:w-[calc((100%-54px)/4)]">
                                <DealCard deal={deal} />
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mt-2 text-center">
                    <a
                        href={campaign.ctaHref}
                        className="group inline-flex items-center gap-2 rounded-lg bg-[#FAB40A] px-8 py-3.5 text-sm font-extrabold text-[#152B4D] shadow-[0_8px_20px_rgba(250,180,10,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#DE9E00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                        {campaign.ctaLabel}
                        <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                    </a>
                </div>
            </div>

            <style>{`
                .dsl-deal-pulse { animation: dsl-deal-pulse 1.4s infinite; }
                @keyframes dsl-deal-pulse {
                    0% { box-shadow: 0 0 0 0 rgba(225, 75, 75, 0.6); }
                    70% { box-shadow: 0 0 0 8px rgba(225, 75, 75, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(225, 75, 75, 0); }
                }
                @media (prefers-reduced-motion: reduce) { .dsl-deal-pulse { animation: none; } }
            `}</style>
        </section>
    );
}