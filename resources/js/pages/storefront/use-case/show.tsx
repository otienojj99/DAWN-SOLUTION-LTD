import { Head } from '@inertiajs/react';
import {StorefrontLayout} from '@/layouts/storefront/storefront-layout';
import { UseCasePage } from '@/components/use-case/UseCasePage';
import type { CategoryNode, ShopProduct } from '@/types/shop';

type Props = {
    useCase: {
        slug: string;
        name: string;
        description: string | null;
        icon: string | null;
        color: string | null;
        image: string | null;
    };
    products: ShopProduct[];
    tree: CategoryNode[];
    categoryPath: string[];
    initialSearch: string;
};

export default function UseCaseShow({ useCase, products, tree, categoryPath, initialSearch }: Props) {
    return (
        <>
            <Head title={`${useCase.name} — Dawn Solutions`} />
            <UseCasePage
                slug={useCase.slug}
                categoryPath={categoryPath}
                initialSearch={initialSearch}
                products={products}
                tree={tree}
            />
        </>
    );
}

UseCaseShow.layout = StorefrontLayout;