import { AlertTriangle, ClipboardList, MessageSquareText, Truck } from 'lucide-react';
import { Banknote, Clock, PackageCheck, ShoppingBag } from 'lucide-react';
import type { AdminAttentionItem, AdminOrderRow, AdminStat } from '@/types/admin';

/** Placeholder content so the dashboard layout has something in it. Replace with props from your controller. */
export const demoStats: AdminStat[] = [
    { id: 'revenue', label: 'Revenue today', value: 'KES 486,200', change: '+12% vs yesterday', trend: 'up', icon: Banknote },
    { id: 'orders', label: 'Orders today', value: '18', change: '+3 vs yesterday', trend: 'up', icon: ShoppingBag },
    { id: 'pending', label: 'Awaiting M-Pesa', value: '4', change: 'Oldest 42 min', trend: 'flat', icon: Clock },
    { id: 'delivered', label: 'Delivered this week', value: '63', change: '-5% vs last week', trend: 'down', icon: PackageCheck },
];

export const demoOrders: AdminOrderRow[] = [
    { id: 'DSL-482911', customer: 'Acme Logistics Ltd', total: 351400, status: 'paid', placedAt: '10 min ago', area: 'Nairobi' },
    { id: 'DSL-482907', customer: 'Grace Wanjiru', total: 76560, status: 'pending', placedAt: '42 min ago', area: 'Nairobi' },
    { id: 'DSL-482899', customer: 'Kisumu Girls High School', total: 1240000, status: 'processing', placedAt: '2 hrs ago', area: 'Outside Nairobi' },
    { id: 'DSL-482893', customer: 'Peter Otieno', total: 8200, status: 'delivered', placedAt: 'Yesterday', area: 'Nairobi' },
    { id: 'DSL-482880', customer: 'BrightPath Consultants', total: 215000, status: 'paid', placedAt: 'Yesterday', area: 'Nairobi' },
    { id: 'DSL-482871', customer: 'Samuel Kiptoo', total: 48900, status: 'cancelled', placedAt: '2 days ago', area: 'Outside Nairobi' },
];

export const demoAttention: AdminAttentionItem[] = [
    { id: 'quotes', icon: ClipboardList, label: 'Quote requests waiting for a reply', count: 3, href: '/admin/quotes' },
    { id: 'delivery', icon: Truck, label: 'Outside-Nairobi orders need a delivery cost', count: 2, href: '/admin/orders/delivery-quotes' },
    { id: 'stock', icon: AlertTriangle, label: 'Products with 5 or fewer in stock', count: 7, href: '/admin/inventory' },
    { id: 'reviews', icon: MessageSquareText, label: 'Reviews waiting for approval', count: 5, href: '/admin/reviews' },
];

/** Revenue per day for the last 7 days, in KES. */
export const demoSales = [
    { day: 'Fri', value: 312000 },
    { day: 'Sat', value: 198000 },
    { day: 'Sun', value: 87000 },
    { day: 'Mon', value: 421000 },
    { day: 'Tue', value: 365000 },
    { day: 'Wed', value: 512000 },
    { day: 'Thu', value: 486200 },
];
