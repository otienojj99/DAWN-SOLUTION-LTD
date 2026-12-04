import { ArrowRight } from 'lucide-react';
import { WhatsAppIcon } from '@/components/chat/WhatsAppIcon';
import { contactInfo } from '@/data/contact';
import { consultingCta } from '@/data/shop-services';
import { whatsappUrl } from '@/lib/whatsapp';
import { show as showUseCase } from '@/routes/shop/use-cases';
import type { UseCasePageContent } from '@/types/collection';

interface UseCaseClosingProps {
    content: UseCasePageContent;
    /** The other collection pages, linked underneath. */
    others: UseCasePageContent[];
}

/** Call to action under the products (WhatsApp / consultation), then links to the other collections. */
export function UseCaseClosing({ content, others }: UseCaseClosingProps) {
    return (
        <section aria-labelledby="use-case-closing" className="bg-white">
            <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 md:py-16">
                <div className="relative isolate overflow-hidden rounded-3xl bg-[#152B4D] px-6 py-10 text-white md:px-12 md:py-14">
                    <div aria-hidden="true" className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-[#325A96]/60 blur-3xl" />
                    <div aria-hidden="true" className="absolute -bottom-28 left-1/3 -z-10 h-64 w-64 rounded-full bg-[#FAB40A]/15 blur-3xl" />
                    <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
                        <div className="max-w-2xl">
                            <h2 id="use-case-closing" className="mb-3 text-[26px] font-extrabold leading-tight md:text-[32px]">
                                {content.closingTitle}
                            </h2>
                            <p className="text-[15px] leading-relaxed text-white/75">{content.closingText}</p>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                            <a
                                href={whatsappUrl(content.whatsappMessage, contactInfo.whatsapp.number)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1FA855] px-6 py-3.5 text-[14.5px] font-extrabold text-white transition-colors hover:bg-[#178a45] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                            >
                                <WhatsAppIcon className="h-5 w-5" />
                                Chat on WhatsApp
                                <span className="sr-only">(opens in a new tab)</span>
                            </a>
                            <a
                                href={consultingCta.primaryHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-6 py-3.5 text-[14.5px] font-bold text-white transition-colors hover:border-[#FAB40A] hover:text-[#FAB40A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                            >
                                <WhatsAppIcon className="h-4 w-4" />
                                {consultingCta.primaryLabel}
                                <span className="sr-only">(opens in a new tab)</span>
                            </a>
                        </div>
                    </div>
                </div>

                <nav aria-label="Other collections" className="mt-10">
                    <h2 className="mb-4 text-center text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#5B6470]">Explore other collections</h2>
                    <ul className="flex flex-wrap justify-center gap-3">
                        {others.map(({ id, title, icon: Icon }) => (
                            <li key={id}>
                                <a
                                    href={showUseCase.url({ slug: id === 'business' ? 'for-business' : id })}
                                    className="group inline-flex items-center gap-2.5 rounded-full border border-[#D5DAE1] bg-white px-5 py-2.5 text-[13.5px] font-bold text-[#152B4D] transition-colors hover:border-[#325A96] hover:bg-[#EAF0F9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#325A96]"
                                >
                                    <Icon className="h-4 w-4 text-[#325A96]" aria-hidden="true" />
                                    {title}
                                    <ArrowRight className="h-3.5 w-3.5 text-[#325A96] transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </section>
    );
}
