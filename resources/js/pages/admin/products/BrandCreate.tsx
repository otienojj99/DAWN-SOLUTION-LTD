import { usePage } from '@inertiajs/react';
import { AdminLayout, PageHeader } from '@/components/admin';
import { BrandForm } from '@/components/admin/entity-forms/BrandForm';

const user = { name: 'Admin User', email: 'admin@dawnsolution.co.ke', role: 'Administrator' };

/** Server must enforce unique slug and re-validate; see README "Brand and category forms". */
export default function BrandCreate({ currentPath = '/admin/brands/create' }: { currentPath?: string }) {
    const { props } = usePage<{ adminPath: string }>();
    const adminBase = `/${props.adminPath || 'admin'}`;

    return (
        <AdminLayout  user={user}>
            <PageHeader title="Create brand" description="Preview the brand form. Save actions stay in your browser and are not persisted." crumbs={[{ label: 'Admin', href: adminBase }, { label: 'Brands', href: `${adminBase}/brands` }, { label: 'Create' }]} />
            <BrandForm cancelHref={`${adminBase}/brands`} previewOnly />
        </AdminLayout>
    );
}
