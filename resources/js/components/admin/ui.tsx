import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatPrice } from '@/lib/format';
import type { AdminOrderRow, AdminStat, OrderStatus } from '@/types/admin';

/** Page title row: breadcrumb, heading, and action buttons on the right. */
export function PageHeader({ title, description, crumbs = [], actions }: { title: string; description?: string; crumbs?: { label: string; href?: string }[]; actions?: ReactNode }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
                {crumbs.length > 0 && (
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              <nav aria-label="Breadcrumb" className="mb-1.5">
                        <ol className="flex flex-wrap items-center gap-1 text-[12.5px] text-[#5B6470]">
                            {crumbs.map((c, i) => (
                                <li key={c.label} className="flex items-center gap-1">
                                    {i > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
                                    {c.href ? <a href={c.href} className="hover:text-[#325A96] hover:underline">{c.label}</a> : <span aria-current="page" className="font-semibold text-[#152B4D]">{c.label}</span>}
                                </li>
                            ))}
                        </ol>
                    </nav>
                )}
                <h1 className="text-[24px] font-extrabold leading-tight text-[#152B4D] md:text-[28px]">{title}</h1>
                {description && <p className="mt-1 text-[13.5px] text-[#5B6470]">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}

export function Panel({ title, action, children, className = '', bare = false }: { title: string; action?: { label: string; href: string }; children: ReactNode; className?: string; bare?: boolean }) {
    return (
        <section aria-label={title} className={`rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_1px_2px_rgba(21,43,77,0.04)] ${className}`}>
            <div className="flex items-center justify-between gap-3 border-b border-[#EEF0F4] px-5 py-4">
                <h2 className="text-[15.5px] font-extrabold text-[#152B4D]">{title}</h2>
                {action && (
                    <a href={action.href} className="inline-flex items-center gap-1 text-[13px] font-bold text-[#325A96] hover:text-[#152B4D]">
                        {action.label}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                )}
            </div>
            <div className={bare ? '' : 'p-5'}>{children}</div>
        </section>
    );
}

const trendStyle = { up: 'text-[#1E9E5A]', down: 'text-[#C0292B]', flat: 'text-[#5B6470]' } as const;

export function StatCard({ stat }: { stat: AdminStat }) {
    const Icon = stat.icon;
    const Trend = stat.trend === 'up' ? ArrowUpRight : stat.trend === 'down' ? ArrowDownRight : null;
    return (
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-[0_1px_2px_rgba(21,43,77,0.04)]">
            <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-semibold text-[#5B6470]">{stat.label}</p>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF0F9] text-[#325A96]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
            </div>
            <p className="mt-2 text-[26px] font-extrabold leading-none text-[#152B4D]">{stat.value}</p>
            {stat.change && (
                <p className={`mt-2.5 flex items-center gap-1 text-[12.5px] font-semibold ${trendStyle[stat.trend ?? 'flat']}`}>
                    {Trend && <Trend className="h-3.5 w-3.5" aria-hidden="true" />}
                    {stat.change}
                </p>
            )}
        </div>
    );
}

const statusStyle: Record<OrderStatus, string> = {
    pending: 'bg-[#FEF3C7] text-[#92400E]',
    paid: 'bg-[#DBEAFE] text-[#1E40AF]',
    processing: 'bg-[#EDE9FE] text-[#5B21B6]',
    delivered: 'bg-[#DCFCE7] text-[#166534]',
    cancelled: 'bg-[#F1F2F4] text-[#5B6470]',
};
const statusLabel: Record<OrderStatus, string> = { pending: 'Awaiting payment', paid: 'Paid', processing: 'Processing', delivered: 'Delivered', cancelled: 'Cancelled' };

/** Coloured pill. The text carries the meaning, colour only reinforces it. */
export function StatusBadge({ status }: { status: OrderStatus }) {
    return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-bold ${statusStyle[status]}`}>{statusLabel[status]}</span>;
}

export function OrdersTable({ orders }: { orders: AdminOrderRow[] }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13.5px]">
                <caption className="sr-only">Recent orders</caption>
                <thead>
                    <tr className="border-b border-[#EEF0F4] text-[11.5px] font-bold uppercase tracking-wide text-[#5B6470]">
                        <th scope="col" className="px-5 py-3">Order</th>
                        <th scope="col" className="px-3 py-3">Customer</th>
                        <th scope="col" className="px-3 py-3">Delivery</th>
                        <th scope="col" className="px-3 py-3 text-right">Total</th>
                        <th scope="col" className="px-3 py-3">Status</th>
                        <th scope="col" className="px-5 py-3 text-right">Placed</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF0F4]">
                    {orders.map((o) => (
                        <tr key={o.id} className="transition-colors hover:bg-[#F9FAFB]">
                            <th scope="row" className="px-5 py-3.5 font-bold"><a href={`/admin/orders/${o.id}`} className="text-[#325A96] hover:underline">{o.id}</a></th>
                            <td className="px-3 py-3.5 font-semibold text-[#2B2B2B]">{o.customer}</td>
                            <td className="px-3 py-3.5 text-[#5B6470]">{o.area}</td>
                            <td className="px-3 py-3.5 text-right font-bold text-[#152B4D]">{formatPrice(o.total)}</td>
                            <td className="px-3 py-3.5"><StatusBadge status={o.status} /></td>
                            <td className="px-5 py-3.5 text-right text-[#5B6470]">{o.placedAt}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
