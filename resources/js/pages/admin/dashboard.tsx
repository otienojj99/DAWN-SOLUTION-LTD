import { Download, Link, Plus } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import { AdminLayout, OrdersTable, PageHeader, Panel, StatCard } from '@/components/admin';
import type { AdminNotification } from '@/components/admin';
import { demoAttention, demoOrders, demoSales, demoStats } from '@/data/admin-demo';
import { formatPrice } from '@/lib/format';



const user = { name: 'Admin User', email: 'admin@dawnsolution.co.ke', role: 'Administrator' };

const notifications: AdminNotification[] = [
    { id: 'n1', text: 'New order DSL-482911 from Acme Logistics Ltd', time: '10 min ago', href: '/admin/orders/DSL-482911', unread: true },
    { id: 'n2', text: 'Quote request: 25 laptops for Kisumu Girls High School', time: '1 hr ago', href: '/admin/quotes', unread: true },
    { id: 'n3', text: 'Dell Latitude 5440 is down to 3 in stock', time: 'Yesterday', href: '/admin/inventory' },
];

/**
 * The admin dashboard home. The numbers here are placeholders (data/admin-demo.ts):
 * send real ones from your controller as props.
 */
export default function Dashboard() {
    const { url, props } = usePage<{ adminPath: string }>();
    const currentPath = url.split('?')[0];
    const adminPath = props.adminPath;
    const admin = (path: string) => `/${adminPath}${path.replace(/^\/admin/, '')}`;
    const max = Math.max(...demoSales.map((d) => d.value));
    return (
        
        <>
        <PageHeader
                title="Dashboard"
                description="Here is what is happening in your store today."
                crumbs={[{ label: 'Admin', href: admin('/admin') }, { label: 'Dashboard' }]}
                actions={
                    <>
                        <button type="button" className="inline-flex items-center gap-2 rounded-lg border border-[#D5DAE1] bg-white px-4 py-2.5 text-[13px] font-bold text-[#152B4D] hover:bg-[#F7F8FA]">
                            <Download className="h-4 w-4" aria-hidden="true" />
                            Export
                        </button>
                        <Link href={admin('/admin/products/create')} className="inline-flex items-center gap-2 rounded-lg bg-[#325A96] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#FAB40A] hover:text-[#152B4D]">
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            Add product
                        </Link>
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {demoStats.map((s) => <StatCard key={s.id} stat={s} />)}
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                <Panel title="Sales, last 7 days" action={{ label: 'Full report', href: admin('/admin/reports') }}>
                    <div className="flex h-[220px] items-end gap-2 sm:gap-4" role="img" aria-label={`Daily sales: ${demoSales.map((d) => `${d.day} ${formatPrice(d.value)}`).join(', ')}`}>
                        {demoSales.map((d) => (
                            <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                                <span className="text-[11px] font-bold text-[#5B6470]">{Math.round(d.value / 1000)}k</span>
                                <div className="w-full max-w-[56px] rounded-t-lg bg-gradient-to-t from-[#325A96] to-[#5B86C7]" style={{ height: `${Math.max(4, (d.value / max) * 150)}px` }} />
                                <span className="text-[12px] font-semibold text-[#5B6470]">{d.day}</span>
                            </div>
                        ))}
                    </div>
                </Panel>

                <Panel title="Needs your attention" bare>
                    <ul className="divide-y divide-[#EEF0F4]">
                        {demoAttention.map(({ id, icon: Icon, label, count, href }) => (
                            <li key={id}>
                                <a href={href} className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-[#F9FAFB]">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF4D6] text-[#B45309]"><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
                                    <span className="min-w-0 flex-1 text-[13.5px] font-semibold text-[#2B2B2B]">{label}</span>
                                    <span className="rounded-full bg-[#152B4D] px-2.5 py-1 text-[12px] font-extrabold text-white">{count}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>

            <Panel title="Recent orders" action={{ label: 'View all orders', href: admin('/admin/orders') }} className="mt-6" bare>
                <OrdersTable orders={demoOrders} />
            </Panel>
        </>
            
        
    );
}

Dashboard.layout = (page: React.ReactNode) => (
    <AdminLayout  user={user} notifications={notifications}>
        {page}
    </AdminLayout>
);
