import { BarChart3, Boxes, ClipboardList, Gauge, ImageIcon, Megaphone, MessageSquareText, Settings, ShoppingBag, Users, Wrench } from 'lucide-react';
import type { AdminNavSection } from '@/types/admin';

/**
 * Admin sidebar. Add a page by adding a link here; the layout handles
 * highlighting, expanding the right group and the collapsed icon view.
 * Badges are demo numbers: send real counts from the server.
 */
export const adminNav: AdminNavSection[] = [
    {
        items: [{ label: 'Dashboard', icon: Gauge, href: '/admin' }],
    },
    {
        title: 'Sales',
        items: [
            { label: 'Orders', icon: ShoppingBag, badge: 6, children: [
                { label: 'All orders', href: '/admin/orders' },
                { label: 'Awaiting payment', href: '/admin/orders/pending', badge: 4 },
                { label: 'Out-of-Nairobi deliveries', href: '/admin/orders/delivery-quotes', badge: 2 },
            ] },
            { label: 'Quotes & enquiries', icon: ClipboardList, href: '/admin/quotes', badge: 3 },
            { label: 'Customers', icon: Users, href: '/admin/customers' },
        ],
    },
    {
        title: 'Catalogue',
        items: [
            { label: 'Products', icon: Boxes, children: [
                { label: 'All products', href: '/admin/products' },
                { label: 'Add product', href: '/admin/products/create' },
                { label: 'Categories', href: '/admin/categories' },
                { label: 'Brands', href: '/admin/brands' },
                { label: 'Collections', href: '/admin/collections' },
                { label: 'Inventory', href: '/admin/inventory' },
            ] },
            { label: 'Promotions', icon: Megaphone, children: [
                { label: 'Deals & clearance', href: '/admin/deals' },
                { label: 'Banners & slides', href: '/admin/banners' },
                { label: 'Coupons', href: '/admin/coupons' },
            ] },
        ],
    },
    {
        title: 'Service',
        items: [
            { label: 'Services', icon: Wrench, children: [
                { label: 'Repair requests', href: '/admin/services/repairs' },
                { label: 'Onsite bookings', href: '/admin/services/onsite' },
            ] },
            { label: 'Reviews', icon: MessageSquareText, href: '/admin/reviews', badge: 5 },
        ],
    },
    {
        title: 'Business',
        items: [
            { label: 'Reports', icon: BarChart3, href: '/admin/reports' },
            { label: 'Content pages', icon: ImageIcon, href: '/admin/pages' },
            { label: 'Settings', icon: Settings, children: [
                { label: 'Store details', href: '/admin/settings/store' },
                { label: 'M-Pesa payments', href: '/admin/settings/payments' },
                { label: 'VAT & delivery', href: '/admin/settings/delivery' },
                { label: 'Staff & roles', href: '/admin/settings/staff' },
            ] },
        ],
    },
];
