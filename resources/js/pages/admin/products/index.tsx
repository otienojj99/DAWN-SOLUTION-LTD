import { useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { AdminLayout, PageHeader } from '@/components/admin';
import { Panel } from '@/components/admin/ui';
import { shopProducts } from '@/data/shop-products';
import { formatPrice } from '@/lib/format';

const user = { name: 'Admin User', email: 'admin@dawnsolution.co.ke', role: 'Administrator' };

export default function ProductsIndex() {
    const { props } = usePage<{ adminPath: string }>();
    const adminPath = props.adminPath || 'admin';
    const [query, setQuery] = useState('');
    const [availability, setAvailability] = useState('all');
    const products = useMemo(() => {
        const q = query.trim().toLowerCase();
        return shopProducts.filter((product) => {
            const matchesQuery = !q || `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(q);
            const matchesAvailability = availability === 'all' || (availability === 'in-stock' ? product.inStock : !product.inStock);
            return matchesQuery && matchesAvailability;
        });
    }, [query, availability]);

    return (
        <AdminLayout user={user}>
            <PageHeader
                title="Products"
                description="Browse and manage the products in your catalogue."
                crumbs={[{ label: 'Admin', href: `/${adminPath}` }, { label: 'Products' }]}
                actions={
                    <Link href={`/${adminPath}/products/create`} className="inline-flex items-center gap-2 rounded-lg bg-[#325A96] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#152B4D]">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add product
                    </Link>
                }
            />

            <div className="mb-5 rounded-xl border border-[#E8D39A] bg-[#FFF9E8] px-4 py-3 text-[13px] text-[#755A12]">
                Preview mode — this list uses sample catalogue data. Changes are not stored.
            </div>

            <Panel title={`${products.length} products`} bare>
                <div className="flex flex-col gap-3 border-b border-[#EEF0F4] p-4 sm:flex-row">
                    <label className="relative min-w-0 flex-1">
                        <span className="sr-only">Search products</span>
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A93A3]" aria-hidden="true" />
                        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, brand, category..." className="h-10 w-full rounded-lg border border-[#D5DAE1] bg-white pl-9 pr-3 text-[13px] outline-none focus:border-[#325A96]" />
                    </label>
                    <label className="sr-only" htmlFor="product-availability">Availability</label>
                    <select id="product-availability" value={availability} onChange={(event) => setAvailability(event.target.value)} className="h-10 rounded-lg border border-[#D5DAE1] bg-white px-3 text-[13px] text-[#2B2B2B] outline-none focus:border-[#325A96]">
                        <option value="all">All availability</option>
                        <option value="in-stock">In stock</option>
                        <option value="out-of-stock">Out of stock</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-[13px]">
                        <caption className="sr-only">Sample products</caption>
                        <thead>
                            <tr className="border-b border-[#EEF0F4] text-[11px] font-bold uppercase tracking-wide text-[#5B6470]">
                                <th scope="col" className="px-5 py-3">Product</th>
                                <th scope="col" className="px-3 py-3">Category</th>
                                <th scope="col" className="px-3 py-3 text-right">Price</th>
                                <th scope="col" className="px-3 py-3">Stock</th>
                                <th scope="col" className="px-3 py-3">Status</th>
                                <th scope="col" className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EEF0F4]">
                            {products.slice(0, 12).map((product) => (
                                <tr key={product.id} className="hover:bg-[#F9FAFB]">
                                    <th scope="row" className="px-5 py-3.5">
                                        <span className="flex items-center gap-3">
                                            <img src={product.image ?? undefined} alt="" className="h-11 w-11 rounded-lg border border-[#EEF0F4] bg-[#F7F8FA] object-cover" />
                                            <span className="min-w-0">
                                                <span className="block truncate font-bold text-[#152B4D]">{product.name}</span>
                                                <span className="block text-[11.5px] font-medium text-[#7A8390]">{product.brand} · {product.id}</span>
                                            </span>
                                        </span>
                                    </th>
                                    <td className="px-3 py-3.5 text-[#5B6470]">{product.category}</td>
                                    <td className="px-3 py-3.5 text-right font-bold text-[#152B4D]">{formatPrice(product.price)}</td>
                                    <td className="px-3 py-3.5 text-[#5B6470]">{product.stockCount ?? (product.inStock ? 'In stock' : '0')}</td>
                                    <td className="px-3 py-3.5">
                                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${product.inStock ? 'bg-[#EAF8EF] text-[#1B6B3A]' : 'bg-[#FFF0F0] text-[#A52A2A]'}`}>
                                            {product.inStock ? 'Available' : 'Out of stock'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-right text-[12px] text-[#8A93A3]">Preview only</td>
                                </tr>
                            ))}
                            {products.length === 0 && (
                                <tr><td colSpan={6} className="px-5 py-12 text-center text-[#5B6470]">No products match your search.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {products.length > 12 && <p className="border-t border-[#EEF0F4] px-5 py-3 text-[12px] text-[#7A8390]">Showing 12 of {products.length} sample products.</p>}
            </Panel>
        </AdminLayout>
    );
}