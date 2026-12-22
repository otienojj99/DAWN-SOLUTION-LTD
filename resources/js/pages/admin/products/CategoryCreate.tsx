// import { usePage } from '@inertiajs/react';
// import { AdminLayout, PageHeader } from '@/components/admin';
// import { CategoryForm } from '@/components/admin/entity-forms/CategoryForm';
// import { demoCategories } from '@/data/admin-catalogue';
// import type { CategoryOption } from '@/types/admin-product';

// const user = { name: 'Admin User', email: 'admin@dawnsolution.co.ke', role: 'Administrator' };

// export default function CategoryCreate({ currentPath = '/admin/categories/create', categories = demoCategories }: { currentPath?: string; categories?: CategoryOption[] }) {
//     const { props } = usePage<{ adminPath: string }>();
//     const adminBase = `/${props.adminPath || 'admin'}`;

//     return (
//         <AdminLayout  user={user}>
//             <PageHeader title="Create category" description="Preview the category form. Save actions stay in your browser and are not persisted." crumbs={[{ label: 'Admin', href: adminBase }, { label: 'Categories', href: `${adminBase}/categories` }, { label: 'Create' }]} />
//             <CategoryForm categories={categories} cancelHref={`${adminBase}/categories`} previewOnly />
//         </AdminLayout>
//     );
// }

import { usePage } from '@inertiajs/react';
import { AdminLayout, PageHeader } from '@/components/admin';
import { CategoryForm } from '@/components/admin/entity-forms/CategoryForm';
import { categoryOptions, type ApiCategoryNode } from '@/lib/product-form';
import type { CategoryFormData } from '@/lib/entity-forms';

const user = { name: 'Admin User', email: 'admin@dawnsolution.co.ke', role: 'Administrator' };

interface ServerCategory {
    numericId: number; path: string; name: string; slug: string;
    parent_id: string | null; description: string;
    image_url: string | null; image_alt: string;
    banner_image_url: string | null;
    sort_order: string; is_active: boolean;
    show_in_nav: boolean; is_featured: boolean;
    level: number; subtreeLevels: number;
}

export default function CategoryCreate({
    categories,
    category,
}: {
    categories: ApiCategoryNode[];
    category?: ServerCategory;
}) {
    const { props } = usePage<{ adminPath: string }>();
    const adminBase = `/${props.adminPath || 'admin'}`;
    const options = categoryOptions(categories);
    const title = category ? 'Edit category' : 'Create category';

    const seed: CategoryFormData | undefined = category && {
        name: category.name,
        slug: category.slug,
        parent_id: category.parent_id ?? '',
        image: category.image_url ? { file: null, preview: category.image_url } : null,
        image_alt: category.image_alt,
        banner: category.banner_image_url ? { file: null, preview: category.banner_image_url } : null,
        description: category.description,
        sort_order: category.sort_order,
        is_active: category.is_active,
        show_in_nav: category.show_in_nav,
        is_featured: category.is_featured,
    };

    return (
        <AdminLayout user={user}>
            <PageHeader
                title={title}
                description={category ? 'Update this category and its shop visibility.' : 'Add a category to organize your shop catalogue.'}
                crumbs={[
                    { label: 'Admin', href: adminBase },
                    { label: 'Categories', href: `${adminBase}/categories` },
                    { label: category ? 'Edit' : 'Create' },
                ]}
            />
            <CategoryForm
                categories={options}
                category={seed}
                action={category ? `${adminBase}/categories/${category.numericId}` : `${adminBase}/categories`}
                method={category ? 'put' : 'post'}
                cancelHref={`${adminBase}/categories`}
                editing={
                    category && {
                        id: category.path,
                        level: category.level,
                        subtreeLevels: category.subtreeLevels,
                    }
                }
            />
        </AdminLayout>
    );
}
