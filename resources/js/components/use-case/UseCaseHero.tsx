import { ArrowDown, Check } from 'lucide-react';
import type { UseCasePageContent } from '@/types/collection';

interface UseCaseHeroProps {
    content: UseCasePageContent;
    /** Number of products on this page, shown in the badge. */
    productCount: number;
    /** `id` of the product list the main button scrolls to. */
    listId: string;
}

/** Splits the headline so the accent phrase can be gold. Plain strings only, no HTML. */
function Headline({ text, accent }: { text: string; accent: string }) {
    const at = text.indexOf(accent);
    if (!accent || at === -1) return <>{text}</>;
    return (
        <>
            {text.slice(0, at)}
            <span className="text-[#FAB40A]">{accent}</span>
            {text.slice(at + accent.length)}
        </>
    );
}

/**
 * Dark navy hero with a photograph, headline, promises and a count of
 * what is on the page. The photo sits right on desktop and behind the text
 * (darkened) on small screens. Decoration is aria-hidden.
 */
export function UseCaseHero({ content, productCount, listId }: UseCaseHeroProps) {
    const Icon = content.icon;
    return (
        <section aria-labelledby="use-case-title" className="relative isolate overflow-hidden bg-[#0F2240] text-white">
            <img src={content.image} alt="" loading="eager" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-30 lg:left-[44%] lg:w-[56%] lg:opacity-100" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0F2240] via-[#0F2240]/90 to-[#0F2240]/55 lg:from-[#0F2240] lg:via-[#0F2240] lg:via-[44%] lg:to-[#0F2240]/10" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.06] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:44px_44px] [-webkit-mask-image:linear-gradient(to_right,black,transparent_70%)] [mask-image:linear-gradient(to_right,black,transparent_70%)]" />
            <div aria-hidden="true" className="absolute -bottom-32 -left-24 -z-10 h-80 w-80 rounded-full bg-[#FAB40A]/10 blur-3xl" />

            <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 md:py-20 lg:py-24">
                <div className="max-w-[640px]">
                    <p className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#FAB40A]/40 bg-[#FAB40A]/10 py-1.5 pl-2 pr-4 text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#FAB40A]">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FAB40A] text-[#152B4D]">
                            <Icon className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                        </span>
                        {content.eyebrow}
                    </p>
                    <h1 id="use-case-title" className="mb-5 text-[34px] font-extrabold leading-[1.1] md:text-[48px]">
                        <Headline text={content.headline} accent={content.accent} />
                    </h1>
                    <p className="mb-7 max-w-[560px] text-[15.5px] leading-relaxed text-white/75">{content.intro}</p>

                    <ul className="mb-9 flex flex-wrap gap-x-6 gap-y-2.5">
                        {content.highlights.map((item) => (
                            <li key={item} className="flex items-center gap-2 text-[13.5px] font-semibold text-white/90">
                                <Check className="h-4 w-4 text-[#FAB40A]" strokeWidth={3} aria-hidden="true" />
                                {item}
                            </li>
                        ))}
                    </ul>

                    <div className="flex flex-wrap items-center gap-4">
                        <a
                            href={`#${listId}`}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#FAB40A] px-6 py-3.5 text-[14.5px] font-extrabold text-[#152B4D] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                            Shop {content.title.replace(/^For /, '')} products
                            <ArrowDown className="h-4 w-4" aria-hidden="true" />
                        </a>
                        <span className="rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-[13px] font-bold text-white backdrop-blur-sm">
                            {productCount} product{productCount === 1 ? '' : 's'} in this collection
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
