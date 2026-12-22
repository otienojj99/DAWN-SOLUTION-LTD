import { useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { AdminLayout, PageHeader } from '@/components/admin';
import { Panel } from '@/components/admin/ui';
import { brands } from '@/data/brands';
import { shopProducts } from '@/data/shop-products';

const user = { name: 'Admin User', email: 'admin@dawnsolution.co.ke', role: 'Administrator' };

export default function BrandsIndex() {
    const { props } = usePage<{ adminPath: string }>();
    const adminPath = props.adminPath || 'admin';
    const [query, setQuery] = useState('');
    const filteredBrands = useMemo(() => {
        const q = query.trim().toLowerCase();
        return brands.filter((brand) => !q || brand.name.toLowerCase().includes(q));
    }, [query]);

    return (
        <AdminLayout user={user}>
            <PageHeader
                title="Brands"
                description="Manage the brands featured across your store."
                crumbs={[{ label: 'Admin', href: `/${adminPath}` }, { label: 'Brands' }]}
                actions={
                    <Link href={`/${adminPath}/brands/create`} className="inline-flex items-center gap-2 rounded-lg bg-[#325A96] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#152B4D]">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add brand
                    </Link>
                }
            />

            <div className="mb-5 rounded-xl border border-[#E8D39A] bg-[#FFF9E8] px-4 py-3 text-[13px] text-[#755A12]">
                Preview mode — this list uses sample storefront brands. Changes are not stored.
            </div>

            <Panel title={`${filteredBrands.length} brands`} bare>
                <div className="border-b border-[#EEF0F4] p-4">
                    <label className="relative block max-w-lg">
                        <span className="sr-only">Search brands</span>
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A93A3]" aria-hidden="true" />
                        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search brands..." className="h-10 w-full rounded-lg border border-[#D5DAE1] bg-white pl-9 pr-3 text-[13px] outline-none focus:border-[#325A96]" />
                    </label>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-[13px]">
                        <caption className="sr-only">Sample brands</caption>
                        <thead>
                            <tr className="border-b border-[#EEF0F4] text-[11px] font-bold uppercase tracking-wide text-[#5B6470]">
                                <th scope="col" className="px-5 py-3">Brand</th>
                                <th scope="col" className="px-3 py-3">Slug</th>
                                <th scope="col" className="px-3 py-3">Products in sample</th>
                                <th scope="col" className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EEF0F4]">
                            {filteredBrands.slice(0, 12).map((brand) => {
                                const productCount = shopProducts.filter((product) => product.brand.toLowerCase() === brand.name.toLowerCase()).length;
                                return (
                                    <tr key={brand.id} className="hover:bg-[#F9FAFB]">
                                        <th scope="row" className="px-5 py-3.5">
                                            <span className="flex items-center gap-3">
                                                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] text-[12px] font-extrabold text-[#325A96]">{brand.name.slice(0, 2).toUpperCase()}</span>
                                                <span className="font-bold text-[#152B4D]">{brand.name}</span>
                                            </span>
                                        </th>
                                        <td className="px-3 py-3.5 text-[#5B6470]">{brand.id}</td>
                                        <td className="px-3 py-3.5 text-[#5B6470]">{productCount}</td>
                                        <td className="px-5 py-3.5 text-right text-[12px] text-[#8A93A3]">Preview only</td>
                                    </tr>
                                );
                            })}
                            {filteredBrands.length === 0 && <tr><td colSpan={4} className="px-5 py-12 text-center text-[#5B6470]">No brands match your search.</td></tr>}
                        </tbody>
                    </table>
                </div>
                {filteredBrands.length > 12 && <p className="border-t border-[#EEF0F4] px-5 py-3 text-[12px] text-[#7A8390]">Showing 12 of {filteredBrands.length} sample brands.</p>}
            </Panel>
        </AdminLayout>
    );
}
