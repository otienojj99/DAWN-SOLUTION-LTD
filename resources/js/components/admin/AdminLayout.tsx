import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { AdminSidebar } from './AdminSidebar';
import { AdminTopbar } from './AdminTopbar';
import { usePage } from '@inertiajs/react';
import type { AdminNotification, AdminUser } from './AdminTopbar';

const COLLAPSE_KEY = 'dsl-admin-collapsed';

interface AdminLayoutProps {
    /** Current URL path (Inertia: usePage().url without the query). Highlights the sidebar. */
    
    // currentPath: string;
    user: AdminUser;
    notifications?: AdminNotification[];
    onSearch?: (query: string) => void;
    onLogout?: () => void;
    children: ReactNode;
}

/**
 * The admin shell: dark sidebar (collapses to icons on desktop, slides in as a
 * drawer on phones and tablets), sticky top bar, and the page below it.
 * Put pages inside it, or use it as your persistent Inertia layout.
 */
export function AdminLayout({ user, notifications, onSearch, onLogout, children }: AdminLayoutProps) {
    const { url } = usePage();
    const currentPath = url.split('?')[0]; 
    const [collapsed, setCollapsed] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const drawerRef = useRef<HTMLDivElement>(null);
    useDialogFocus(drawerRef, menuOpen, () => setMenuOpen(false));

    // Remember the collapsed choice (after mount, so server and first client HTML match).
    useEffect(() => {
        try {
            setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === '1');
        } catch {
            /* storage blocked */
        }
    }, []);
    const toggleCollapsed = () => {
        setCollapsed((v) => {
            try {
                window.localStorage.setItem(COLLAPSE_KEY, v ? '0' : '1');
            } catch {
                /* ignore */
            }
            return !v;
        });
    };

    return (
        <div className="min-h-screen bg-[#F4F6FA] text-[#2B2B2B]">
            <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-[#FAB40A] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#152B4D]">
                Skip to content
            </a>

            {/* Desktop sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-40 hidden transition-[width] duration-200 motion-reduce:transition-none lg:block ${collapsed ? 'w-[76px]' : 'w-[264px]'}`}>
                <AdminSidebar currentPath={currentPath} collapsed={collapsed} />
            </aside>

            {/* Mobile drawer */}
            {menuOpen && (
                <div className="fixed inset-0 z-[60] lg:hidden">
                    <div className="absolute inset-0 bg-[#152B4D]/50" onClick={() => setMenuOpen(false)} aria-hidden="true" />
                    <div ref={drawerRef} role="dialog" aria-modal="true" aria-label="Admin menu" className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-2xl">
                        <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="absolute right-2 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FAB40A]">
                            <X className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <AdminSidebar currentPath={currentPath} onNavigate={() => setMenuOpen(false)} />
                    </div>
                </div>
            )}

            <div className={`transition-[padding] duration-200 motion-reduce:transition-none ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-[264px]'}`}>
                <AdminTopbar user={user} notifications={notifications} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} onOpenMenu={() => setMenuOpen(true)} onSearch={onSearch} onLogout={onLogout} />
                <main id="admin-main" tabIndex={-1} className="mx-auto max-w-[1400px] px-4 pb-12 pt-6 outline-none sm:px-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
