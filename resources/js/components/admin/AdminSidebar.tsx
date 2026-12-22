import { ChevronDown, ExternalLink } from 'lucide-react';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { adminNav } from '@/data/admin-nav';
import type { AdminNavItem, AdminNavSection } from '@/types/admin';
import admin from '@/routes/admin';

interface AdminSidebarProps {
    currentPath: string;
    /** Icons only (desktop). Groups become a link to their first page. */
    collapsed?: boolean;
    sections?: AdminNavSection[];
    /** Called after a link is followed (closes the mobile drawer). */
    onNavigate?: () => void;
}

const isActive = (path: string, href: string) => (href === '/admin' ? path === '/admin' : path === href || path.startsWith(`${href}/`));

function Badge({ n, collapsed }: { n: number; collapsed?: boolean }) {
    return (
        <span className={collapsed ? 'absolute right-1 top-1 h-2 w-2 rounded-full bg-[#FAB40A]' : 'ml-auto min-w-[20px] rounded-full bg-[#FAB40A] px-1.5 py-0.5 text-center text-[10.5px] font-extrabold leading-none text-[#152B4D]'}>
            {collapsed ? <span className="sr-only">{n} waiting</span> : n}
        </span>
    );
}

function NavItem({ item, currentPath, collapsed, onNavigate }: { item: AdminNavItem; currentPath: string; collapsed?: boolean; onNavigate?: () => void }) {
    const { adminPath } = usePage<{ adminPath: string }>().props;
    const admin = (href: string) => `/${adminPath}${href.replace(/^\/admin/, '')}`;
    const Icon = item.icon;
    const childActive = item.children?.some((c) => isActive(currentPath, c.href)) ?? false;
    const active = item.href ? isActive(currentPath, item.href) : childActive;
    const [expanded, setExpanded] = useState(childActive);
    const base = 'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FAB40A]';
    const tone = active ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white';
    const icon = <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-[#FAB40A]' : ''}`} aria-hidden="true" />;
    const collapsedCls = collapsed ? 'justify-center px-0' : '';

    // Plain link, or (when collapsed) a group shown as a link to its first page.
    const href = item.href ?? (collapsed ? item.children?.[0]?.href : undefined);
    if (href) {
        return (
            <li>
                {/* <a href={href} onClick={onNavigate} aria-current={item.href && active ? 'page' : undefined} title={collapsed ? item.label : undefined} className={`${base} ${tone} ${collapsedCls}`}>
                    {icon}
                    {collapsed ? <span className="sr-only">{item.label}</span> : <span className="truncate">{item.label}</span>}
                    {item.badge ? <Badge n={item.badge} collapsed={collapsed} /> : null}
                </a> */}
                <Link
                    href={admin(href)}
                    onClick={onNavigate}
                    prefetch="hover"
                    aria-current={item.href && active ? 'page' : undefined}
                    title={collapsed ? item.label : undefined}
                    className={`${base} ${tone} ${collapsedCls}`}
                >
                    {icon}
                    {collapsed ? <span className="sr-only">{item.label}</span> : <span className="truncate">{item.label}</span>}
                    {item.badge ? <Badge n={item.badge} collapsed={collapsed} /> : null}
                </Link>
            </li>
        );
    }

    const panelId = `nav-${item.label.replace(/\W+/g, '-').toLowerCase()}`;
    return (
        <li>
            <button type="button" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded} aria-controls={panelId} className={`${base} ${tone}`}>
                {icon}
                <span className="truncate">{item.label}</span>
                {item.badge ? <Badge n={item.badge} /> : null}
                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none ${item.badge ? '' : 'ml-auto'} ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {expanded && (
                <ul id={panelId} className="ml-[21px] mt-1 space-y-0.5 border-l border-white/15 pl-3">
                    {item.children!.map((child) => {
                        const on = isActive(currentPath, child.href);
                        return (
                            <li key={child.href}>
                                <Link href={admin(child.href)} onClick={onNavigate} aria-current={on ? 'page' : undefined} className={`flex items-center gap-2 rounded-md px-3 py-2 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FAB40A] ${on ? 'font-bold text-[#FAB40A]' : 'text-white/65 hover:text-white'}`}>
                                    <span className="truncate">{child.label}</span>
                                    {child.badge ? <Badge n={child.badge} /> : null}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </li>
    );
}

/** The sidebar's contents: brand, grouped navigation, and a link back to the shop. Used by the fixed desktop sidebar and the mobile drawer. */
export function AdminSidebar({ currentPath, collapsed = false, sections = adminNav, onNavigate }: AdminSidebarProps) {
    return (
        <div className="flex h-full flex-col bg-[#152B4D] text-white">
            <div className={`flex h-16 shrink-0 items-center border-b border-white/10 ${collapsed ? 'justify-center' : 'gap-2.5 px-5'}`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FAB40A] text-[16px] font-extrabold text-[#152B4D]" aria-hidden="true">D</span>
                {!collapsed && (
                    <span className="min-w-0 leading-tight">
                        <span className="block truncate text-[15px] font-extrabold">Dawn Solution</span>
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Admin</span>
                    </span>
                )}
            </div>

            <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
                {sections.map((section, i) => (
                    <div key={section.title ?? i} className={i > 0 ? 'mt-5' : ''}>
                        {section.title && (collapsed ? <hr className="mx-2 mb-2 border-white/10" /> : <p className="mb-1.5 px-3 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-white/40">{section.title}</p>)}
                        <ul className="space-y-0.5">
                            {section.items.map((item) => (
                                <NavItem key={item.label} item={item} currentPath={currentPath} collapsed={collapsed} onNavigate={onNavigate} />
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="shrink-0 border-t border-white/10 p-3">
                <a href="/" target="_blank" rel="noopener noreferrer" title={collapsed ? 'View store' : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-white/70 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FAB40A] ${collapsed ? 'justify-center px-0' : ''}`}>
                    <ExternalLink className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    {collapsed ? <span className="sr-only">View store (opens in a new tab)</span> : <>View store<span className="sr-only"> (opens in a new tab)</span></>}
                </a>
            </div>
        </div>
    );
}
