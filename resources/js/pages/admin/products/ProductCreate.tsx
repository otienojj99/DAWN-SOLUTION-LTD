import { AdminLayout, PageHeader } from '@/components/admin';
import type { AdminNotification } from '@/components/admin';
import { ProductForm } from '@/components/admin/product-form/ProductForm';
// import { demoBrands, demoCategories, demoProductSearch } from '@/data/admin-catalogue';
// import { ApiCategoryNode } from '@/lib/product-form';
import { categoryOptions, type ApiCategoryNode } from '@/lib/product-form';
import type { BrandOption, ProductHit } from '@/types/admin-product';
import { usePage } from '@inertiajs/react';

const user = { name: 'Admin User', email: 'admin@dawnsolution.co.ke', role: 'Administrator' };
const notifications: AdminNotification[] = [];

interface ProductCreateProps {
    currentPath?: string;
    /** Flattened category tree from the controller. Falls back to demo data. */
    categories: ApiCategoryNode[];
    brands: BrandOption[];
    action: string; 
}

/** Bundle search. Replace with the real endpoint: GET /admin/products/search?q= returning ProductHit[]. */
async function searchProducts(q: string): Promise<ProductHit[]> {
    // if (typeof window !== 'undefined' && (window as { __demoSearch?: boolean }).__demoSearch === false) {
    //     const res = await fetch(`/admin/products/search?q=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' } });
    //     if (!res.ok) throw new Error('Search failed');
    //     return res.json();
    // }
    // return demoProductSearch(q);

    const res =  await fetch(`/admin/products/search?q=${encodeURIComponent(q)}`, {
        headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error('Search failed');
    return res.json();
}

export default function ProductCreate({  currentPath = '/admin/products/create', categories, brands, action, }: ProductCreateProps) {
    const { props } = usePage<{ adminPath: string }>();
    const adminBase = `/${props.adminPath || 'admin'}`;

    return (
        <AdminLayout  user={user} notifications={notifications}>
            <PageHeader
                title="Create product"
                description="Add a new product to the catalogue."
                crumbs={[{ label: 'Admin', href: adminBase }, { label: 'Products', href: `${adminBase}/products` }, { label: 'Create' }]}
            />
            <ProductForm 
                categories={categoryOptions(categories)}
                brands={brands}
                action={action}
                cancelHref={`${adminBase}/products`}
                onSearchProducts={searchProducts}
            />
        </AdminLayout>
    );
}
