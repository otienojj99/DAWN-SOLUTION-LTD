import { useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { AdminLayout, PageHeader } from '@/components/admin';
import { Panel } from '@/components/admin/ui';
import { demoCategories } from '@/data/admin-catalogue';
import type { CategoryOption } from '@/types/admin-product';

const user = { name: 'Admin User', email: 'admin@dawnsolution.co.ke', role: 'Administrator' };

function parentName(category: CategoryOption, categories: CategoryOption[]) {
    const parentId = category.id.split('/').slice(0, -1).join('/');
    return categories.find((candidate) => candidate.id === parentId)?.label ?? 'Top level';
}

export default function CategoriesIndex() {
    const { props } = usePage<{ adminPath: string }>();
    const adminPath = props.adminPath || 'admin';
    const [query, setQuery] = useState('');
    const categories = useMemo(() => {
        const q = query.trim().toLowerCase();
        return demoCategories.filter((category) => !q || `${category.label} ${category.id}`.toLowerCase().includes(q));
    }, [query]);

    return (
        <AdminLayout user={user}>
            <PageHeader
                title="Categories"
                description="Organize the shop catalogue into a clear category tree."
                crumbs={[{ label: 'Admin', href: `/${adminPath}` }, { label: 'Categories' }]}
                actions={
                    <Link href={`/${adminPath}/categories/create`} className="inline-flex items-center gap-2 rounded-lg bg-[#325A96] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#152B4D]">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add category
                    </Link>
                }
            />

            <div className="mb-5 rounded-xl border border-[#E8D39A] bg-[#FFF9E8] px-4 py-3 text-[13px] text-[#755A12]">
                Preview mode — these categories come from sample shop data. Changes are not stored.
            </div>

            <Panel title={`${categories.length} categories`} bare>
                <div className="border-b border-[#EEF0F4] p-4">
                    <label className="relative block max-w-lg">
                        <span className="sr-only">Search categories</span>
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A93A3]" aria-hidden="true" />
                        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search categories..." className="h-10 w-full rounded-lg border border-[#D5DAE1] bg-white pl-9 pr-3 text-[13px] outline-none focus:border-[#325A96]" />
                    </label>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[620px] text-left text-[13px]">
                        <caption className="sr-only">Sample category tree</caption>
                        <thead>
                            <tr className="border-b border-[#EEF0F4] text-[11px] font-bold uppercase tracking-wide text-[#5B6470]">
                                <th scope="col" className="px-5 py-3">Category</th>
                                <th scope="col" className="px-3 py-3">Parent</th>
                                <th scope="col" className="px-3 py-3">Level</th>
                                <th scope="col" className="px-3 py-3">Product assignment</th>
                                <th scope="col" className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EEF0F4]">
                            {categories.map((category) => (
                                <tr key={category.id} className="hover:bg-[#F9FAFB]">
                                    <th scope="row" className="px-5 py-3.5">
                                        <span className="flex items-center gap-2 font-bold text-[#152B4D]" style={{ paddingLeft: `${category.depth * 18}px` }}>
                                            {category.depth > 0 && <span className="font-normal text-[#AAB1BB]" aria-hidden="true">└</span>}
                                            {category.label}
                                        </span>
                                        <span className="mt-0.5 block pl-0 text-[11px] font-normal text-[#8A93A3]" style={{ marginLeft: `${category.depth * 18}px` }}>{category.id}</span>
                                    </th>
                                    <td className="px-3 py-3.5 text-[#5B6470]">{parentName(category, demoCategories)}</td>
                                    <td className="px-3 py-3.5 text-[#5B6470]">Level {category.depth + 1}</td>
                                    <td className="px-3 py-3.5">
                                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${category.leaf ? 'bg-[#EAF0F9] text-[#325A96]' : 'bg-[#F1F2F4] text-[#5B6470]'}`}>
                                            {category.leaf ? 'Products' : 'Subcategories'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-right text-[12px] text-[#8A93A3]">Preview only</td>
                                </tr>
                            ))}
                            {categories.length === 0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-[#5B6470]">No categories match your search.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </Panel>
        </AdminLayout>
    );
}