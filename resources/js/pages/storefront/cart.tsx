import { Head } from '@inertiajs/react';
import { StorefrontLayout } from '@/layouts/storefront/storefront-layout';
import { CartPage } from '@/components/commerce';

export default function Cart() {
    return (
        <>
            <Head title="Your Cart — Dawn Solutions" />
            <CartPage />
        </>
    );
}

Cart.layout = (page: React.ReactNode) => <StorefrontLayout>{page}</StorefrontLayout>;