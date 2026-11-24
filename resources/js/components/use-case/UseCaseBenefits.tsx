import type { UseCasePageContent } from '@/types/collection';

/** Four reasons to buy, as icon cards. */
export function UseCaseBenefits({ content }: { content: UseCasePageContent }) {
    return (
        <section aria-labelledby="use-case-benefits" className="bg-white">
            <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 md:py-14">
                <h2 id="use-case-benefits" className="mb-8 text-center text-[22px] font-extrabold text-[#152B4D] md:text-[26px]">
                    {content.benefitsTitle}
                </h2>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {content.benefits.map(({ icon: Icon, title, text }) => (
                        <li key={title} className="group rounded-2xl border border-[#E4E7EC] bg-[#F9FAFB] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#325A96]/40 hover:bg-white hover:shadow-[0_14px_30px_rgba(21,43,77,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#325A96] text-white transition-colors duration-300 group-hover:bg-[#FAB40A] group-hover:text-[#152B4D]">
                                <Icon className="h-6 w-6" aria-hidden="true" />
                            </span>
                            <h3 className="mb-1.5 text-[15.5px] font-extrabold text-[#152B4D]">{title}</h3>
                            <p className="text-[13.5px] leading-relaxed text-[#5B6470]">{text}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
