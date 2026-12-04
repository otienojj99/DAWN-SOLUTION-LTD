import { Bell, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings, User } from 'lucide-react';
import { useId } from 'react';
import type { FormEvent } from 'react';
import { Dropdown } from './Dropdown';

export interface AdminUser {
    name: string;
    email: string;
    role: string;
}

export interface AdminNotification {
    id: string;
    text: string;
    time: string;
    href: string;
    unread?: boolean;
}

interface AdminTopbarProps {
    user: AdminUser;
    notifications?: AdminNotification[];
    collapsed: boolean;
    onToggleCollapsed: () => void;
    onOpenMenu: () => void;
    onSearch?: (query: string) => void;
    onLogout?: () => void;
}

const iconBtn = 'flex h-10 w-10 items-center justify-center rounded-lg text-[#2B2B2B] transition-colors hover:bg-[#F0F3F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#325A96]';

/** Sticky top bar: menu / collapse buttons, search, notifications and the signed-in admin's menu. */
export function AdminTopbar({ user, notifications = [], collapsed, onToggleCollapsed, onOpenMenu, onSearch, onLogout }: AdminTopbarProps) {
    const searchId = useId();
    const unread = notifications.filter((n) => n.unread).length;
    const initials = user.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const q = String(new FormData(e.currentTarget).get('q') ?? '').trim();
        if (q) onSearch?.(q);
    }

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-[#E4E7EC] bg-white/95 px-3 backdrop-blur sm:gap-3 sm:px-6">
            <button type="button" onClick={onOpenMenu} aria-label="Open menu" className={`${iconBtn} lg:hidden`}>
                <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={onToggleCollapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-pressed={collapsed} className={`${iconBtn} hidden lg:flex`}>
                {collapsed ? <PanelLeftOpen className="h-5 w-5" aria-hidden="true" /> : <PanelLeftClose className="h-5 w-5" aria-hidden="true" />}
            </button>

            <form role="search" onSubmit={submit} className="relative min-w-0 max-w-[480px] flex-1">
                <label htmlFor={searchId} className="sr-only">Search orders, products, customers</label>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A93A3]" aria-hidden="true" />
                <input id={searchId} name="q" type="search" placeholder="Search orders, products, customers..." className="h-10 w-full rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] pl-10 pr-3 text-[13.5px] text-[#2B2B2B] outline-none transition-colors placeholder:text-[#8A93A3] focus:border-[#325A96] focus:bg-white" />
            </form>

            <div className="ml-auto flex items-center gap-1 sm:gap-2">
                <Dropdown
                    label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
                    triggerClassName={`${iconBtn} relative`}
                    panelClassName="w-[min(360px,calc(100vw-1.5rem))]"
                    trigger={
                        <>
                            <Bell className="h-5 w-5" aria-hidden="true" />
                            {unread > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#E14B4B]" aria-hidden="true" />}
                        </>
                    }
                >
                    {(close) => (
                        <div>
                            <p className="border-b border-[#E4E7EC] px-4 py-3 text-[14px] font-extrabold text-[#152B4D]">Notifications</p>
                            {notifications.length === 0 ? (
                                <p className="px-4 py-8 text-center text-[13.5px] text-[#5B6470]">You are all caught up.</p>
                            ) : (
                                <ul className="max-h-[320px] divide-y divide-[#E4E7EC] overflow-y-auto">
                                    {notifications.map((n) => (
                                        <li key={n.id}>
                                            <a href={n.href} onClick={close} className="flex gap-3 px-4 py-3 hover:bg-[#F7F8FA]">
                                                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.unread ? 'bg-[#E14B4B]' : 'bg-transparent'}`} aria-hidden="true" />
                                                <span className="min-w-0">
                                                    <span className="block text-[13px] font-semibold text-[#2B2B2B]">{n.text}{n.unread && <span className="sr-only"> (unread)</span>}</span>
                                                    <span className="block text-[11.5px] text-[#5B6470]">{n.time}</span>
                                                </span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </Dropdown>

                <Dropdown
                    label={`Account, ${user.name}`}
                    triggerClassName="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-[#F0F3F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#325A96]"
                    panelClassName="w-[240px]"
                    trigger={
                        <>
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#325A96] text-[13px] font-extrabold text-white" aria-hidden="true">{initials}</span>
                            <span className="hidden text-left leading-tight md:block">
                                <span className="block text-[13px] font-bold text-[#152B4D]">{user.name}</span>
                                <span className="block text-[11.5px] text-[#5B6470]">{user.role}</span>
                            </span>
                        </>
                    }
                >
                    {(close) => (
                        <div>
                            <div className="border-b border-[#E4E7EC] px-4 py-3">
                                <p className="text-[14px] font-extrabold text-[#152B4D]">{user.name}</p>
                                <p className="truncate text-[12px] text-[#5B6470]">{user.email}</p>
                            </div>
                            <div className="py-1.5">
                                <a href="/admin/profile" onClick={close} className="flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] text-[#2B2B2B] hover:bg-[#F7F8FA]"><User className="h-4 w-4 text-[#325A96]" aria-hidden="true" />My profile</a>
                                <a href="/admin/settings/store" onClick={close} className="flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] text-[#2B2B2B] hover:bg-[#F7F8FA]"><Settings className="h-4 w-4 text-[#325A96]" aria-hidden="true" />Settings</a>
                            </div>
                            <div className="border-t border-[#E4E7EC] py-1.5">
                                <button type="button" onClick={() => { close(); onLogout?.(); }} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[13.5px] font-semibold text-[#C0292B] hover:bg-[#F7F8FA]"><LogOut className="h-4 w-4" aria-hidden="true" />Sign out</button>
                            </div>
                        </div>
                    )}
                </Dropdown>
            </div>
        </header>
    );
}
