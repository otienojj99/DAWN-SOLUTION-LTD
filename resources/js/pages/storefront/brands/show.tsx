import { Head } from '@inertiajs/react';
import {StorefrontLayout} from '@/layouts/storefront/storefront-layout';
import { BrandPage } from '@/components/brand/BrandPage';
import type { CategoryNode, ShopProduct } from '@/types/shop';

type BrandInfo = {
    id: number;
    name: string;
    slug: string;
    logoUrl: string | null;
    website: string | null;
    description: string | null;
    tagline: string;
};

type Props = {
    brand: BrandInfo;
    products: ShopProduct[];
    tree: CategoryNode[];
    categoryPath: string[];
    initialSearch: string;
};

export default function BrandShow({ brand, products, tree, categoryPath, initialSearch }: Props) {
    return (
        <>
            <Head title={`${brand.name} — Dawn Solutions`} />
            <BrandPage
                brand={brand}
                products={products}
                tree={tree}
                categoryPath={categoryPath}
                initialSearch={initialSearch}
            />
        </>
    );
}

BrandShow.layout = (page: React.ReactNode) => <StorefrontLayout>{page}</StorefrontLayout>;