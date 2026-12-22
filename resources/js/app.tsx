import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { CommerceProvider } from '@/components/commerce/CommerceProvider';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { ServerCart, ServerWishlist } from '@/types/cart';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp<{ cart?: ServerCart | null; wishlist?: ServerWishlist | null }>({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
            case name === 'storefront/home':
                return null;
            case name === 'storefront/cart':
            case name === 'storefront/shop':
            case name === 'storefront/product/product':
                return null;
            case name.startsWith('admin/'):
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
            case name.startsWith('teams/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app, { page }) {
        return (
            <TooltipProvider delayDuration={0}>
                <CommerceProvider initialCart={page.props.cart} initialWishlist={page.props.wishlist}>{app}</CommerceProvider>
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
