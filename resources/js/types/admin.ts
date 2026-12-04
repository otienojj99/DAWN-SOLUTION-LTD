import type { LucideIcon } from 'lucide-react';

export interface AdminNavLink {
    label: string;
    href: string;
    /** Small count badge, e.g. orders waiting. */
    badge?: number;
}

export interface AdminNavItem {
    label: string;
    icon: LucideIcon;
    /** A plain link... */
    href?: string;
    badge?: number;
    /** ...or a group that expands to these links. */
    children?: AdminNavLink[];
}

export interface AdminNavSection {
    /** Small heading above the group of items; omit for none. */
    title?: string;
    items: AdminNavItem[];
}

export type OrderStatus = 'pending' | 'paid' | 'processing' | 'delivered' | 'cancelled';

export interface AdminStat {
    id: string;
    label: string;
    value: string;
    /** "+12% vs last week". */
    change?: string;
    trend?: 'up' | 'down' | 'flat';
    icon: LucideIcon;
}

export interface AdminOrderRow {
    id: string;
    customer: string;
    total: number;
    status: OrderStatus;
    placedAt: string;
    area: 'Nairobi' | 'Outside Nairobi';
}

export interface AdminAttentionItem {
    id: string;
    icon: LucideIcon;
    label: string;
    count: number;
    href: string;
}
