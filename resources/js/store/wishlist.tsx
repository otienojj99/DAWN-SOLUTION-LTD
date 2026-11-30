import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { router } from '@inertiajs/react';
import { productToWishlistItem } from '@/lib/cart-adapter';
import type { Product } from '@/types/product';
import type { ServerWishlist, WishlistItem } from '@/types/cart';

interface WishlistContextValue {
    items: WishlistItem[];
    count: number;
    itemIds: Set<string>;
    isWishlisted: (productId: string) => boolean;
    toggle: (product: Product) => void;
    remove: (productId: string) => void;
    clear: () => void;
    busy: boolean;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children, initialWishlist }: { children: ReactNode; initialWishlist?: ServerWishlist | null }) {
    const [serverWishlist, setServerWishlist] = useState<ServerWishlist | null>(initialWishlist ?? null);

    const [items, setItems] = useState<WishlistItem[]>(() => serverWishlist?.items ?? []);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const syncWishlist = (wishlist: ServerWishlist | null | undefined) => setServerWishlist(wishlist ?? null);
        const unsubscribeNavigate = router.on('navigate', ({ detail }) => {
            syncWishlist(detail.page.props.wishlist as ServerWishlist | null | undefined);
        });
        const unsubscribeClientVisit = router.on('clientVisit', ({ detail }) => {
            syncWishlist(detail.page.props.wishlist as ServerWishlist | null | undefined);
        });

        return () => {
            unsubscribeNavigate();
            unsubscribeClientVisit();
        };
    }, []);

    useEffect(() => {
        if (serverWishlist) {
            setItems(serverWishlist.items);
        }
    }, [serverWishlist]);

    const itemIds = useMemo(() => new Set(items.map((i) => i.productId)), [items]);
    const count = items.length;

    const csrf = typeof document !== 'undefined'
        ? (document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '')
        : '';

    const request = useCallback(async (
        method: 'POST' | 'DELETE',
        url: string,
        body?: unknown,
    ) => {
        const res = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrf,
            },
            body: body ? JSON.stringify(body) : undefined,
        });

        const json = await res.json();
        if (!res.ok) throw new Error(json?.message ?? 'Wishlist update failed');
        return json as { items: WishlistItem[]; itemIds: string[]; count: number; added?: boolean };
    }, [csrf]);

    const toggle = useCallback((product: Product) => {
        if (busy) return;

        const wasWishlisted = itemIds.has(product.id);

        // Optimistic update
        if (wasWishlisted) {
            setItems((prev) => prev.filter((i) => i.productId !== product.id));
        } else {
            setItems((prev) => [productToWishlistItem(product), ...prev]);
        }

        setBusy(true);
        void (async () => {
            try {
                const data = await request('POST', '/wishlist/toggle', {
                    product_id: product.id,
                });
                setItems(data.items);
            } catch (err) {
                console.error('Wishlist sync failed:', err);
                // Rollback
                if (wasWishlisted) {
                    setItems((prev) => [productToWishlistItem(product), ...prev]);
                } else {
                    setItems((prev) => prev.filter((i) => i.productId !== product.id));
                }
            } finally {
                setBusy(false);
            }
        })();
    }, [busy, itemIds, request]);

    const remove = useCallback((productId: string) => {
        const prev = items;
        setItems((cur) => cur.filter((i) => i.productId !== productId));

        void (async () => {
            try {
                const data = await request('DELETE', `/wishlist/items/${productId}`);
                setItems(data.items);
            } catch (err) {
                console.error('Wishlist sync failed:', err);
                setItems(prev);
            }
        })();
    }, [items, request]);

    const clear = useCallback(() => {
        const prev = items;
        setItems([]);

        void (async () => {
            try {
                await request('DELETE', '/wishlist');
            } catch (err) {
                console.error('Wishlist sync failed:', err);
                setItems(prev);
            }
        })();
    }, [items, request]);

    const value = useMemo<WishlistContextValue>(() => ({
        items,
        count,
        itemIds,
        isWishlisted: (productId) => itemIds.has(productId),
        toggle,
        remove,
        clear,
        busy,
    }), [items, count, itemIds, toggle, remove, clear, busy]);

    return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
    const ctx = useContext(WishlistContext);
    if (!ctx) throw new Error('useWishlist must be used inside <CommerceProvider>.');
    return ctx;
}

export function useOptionalWishlist(): WishlistContextValue | null {
    return useContext(WishlistContext);
}
