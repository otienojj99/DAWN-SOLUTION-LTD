import { formatPrice } from '@/lib/format';
import type { Deal } from '@/types/deal';

const LOW_STOCK_AT = 10;

interface DealCardProps {
    deal: Deal;
}

export function DealCard({ deal }: DealCardProps) {
    const soldOut = deal.quantityLeft <= 0;
    const lowStock = !soldOut && deal.quantityLeft <= LOW_STOCK_AT;

    const savePercent = deal.priceOld > deal.priceNow
        ? Math.round(((deal.priceOld - deal.priceNow) / deal.priceOld) * 100)
        : null;

    const saved = savePercent ? deal.priceOld - deal.priceNow : null;

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_6px_18px_rgba(0,0,0,0.18)] ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_34px_rgba(0,0,0,0.3)] focus-within:ring-2 focus-within:ring-[#FAB40A] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#F4F5F7]">
                {deal.image ? (
                    <img
                        src={deal.image}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-[#5B6470]">
                        No image
                    </div>
                )}
                <span
                    className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-[12.5px] font-extrabold text-white shadow-sm ${
                        soldOut ? 'bg-[#5B6470]' : 'bg-[#E14B4B]'
                    }`}
                >
                    {soldOut ? 'Sold out' : savePercent ? `-${savePercent}%` : 'Deal'}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-4">
                <p className="mb-1 text-[10.5px] font-bold uppercase tracking-wide text-[#325A96]">
                    {deal.brand}
                </p>

                <h3 className="mb-3 line-clamp-2 min-h-[2.6rem] text-[14.5px] font-bold leading-snug text-[#2B2B2B]">
                    <a
                        href={`/shop/products/${deal.slug}`}
                        className="transition-colors duration-150 after:absolute after:inset-0 after:z-10 hover:text-[#325A96] focus-visible:outline-none"
                    >
                        {deal.name}
                    </a>
                </h3>

                <div className="mt-auto">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <span className="text-[19px] font-extrabold text-[#152B4D]">
                            {formatPrice(deal.priceNow, 'KES')}
                        </span>
                        {savePercent && (
                            <span className="text-[12.5px] text-[#9AA3AF] line-through">
                                {formatPrice(deal.priceOld, 'KES')}
                            </span>
                        )}
                    </div>
                    <div className="mt-1.5 flex min-h-[1.25rem] flex-wrap items-center justify-between gap-x-3 text-[12px] font-bold">
                        {saved !== null ? (
                            <span className="text-[#1E9E5A]">
                                You save {formatPrice(saved, 'KES')}
                            </span>
                        ) : (
                            <span />
                        )}
                        {lowStock && (
                            <span className="text-[#E14B4B]">
                                Only {deal.quantityLeft} left
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}