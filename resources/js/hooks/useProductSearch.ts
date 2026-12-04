// import { useEffect, useRef, useState } from 'react';
// import { searchProducts } from '@/lib/search';
// import type { SearchResult } from '@/lib/search';
// import type { ShopProduct } from '@/types/shop';

// /** What an async (server) search returns. Same shape as the built-in one. */
// export type SearchFn = (query: string, signal: AbortSignal) => Promise<SearchResult>;

// export interface ProductSearchState {
//     result: SearchResult;
//     loading: boolean;
//     error: string | null;
//     /** The trimmed query the result belongs to. */
//     settledFor: string;
// }

// const EMPTY: SearchResult = { items: [], total: 0 };

// /**
//  * Debounced search. With `search` (e.g. a fetch to your Laravel endpoint) it
//  * asks the server and ignores answers that arrive after a newer query; with
//  * `catalogue` it searches locally and instantly. Needs 2+ characters.
//  */
// export function useProductSearch(query: string, options: { catalogue?: ShopProduct[]; search?: SearchFn; limit?: number; delay?: number; minLength?: number }): ProductSearchState {
//     const { catalogue, search, limit = 6, delay = 150, minLength = 2 } = options;
//     const [state, setState] = useState<ProductSearchState>({ result: EMPTY, loading: false, error: null, settledFor: '' });
//     const run = useRef(0);

//     useEffect(() => {
//         const q = query.trim();
//         run.current += 1;
//         const mine = run.current;
//         if (q.length < minLength) {
//             setState({ result: EMPTY, loading: false, error: null, settledFor: '' });
//             return;
//         }
//         const controller = new AbortController();
//         setState((s) => ({ ...s, loading: !!search }));
//         const timer = setTimeout(async () => {
//             try {
//                 const result = search ? await search(q, controller.signal) : searchProducts(catalogue ?? [], q, limit);
//                 if (mine === run.current) setState({ result, loading: false, error: null, settledFor: q });
//             } catch (err) {
//                 if (controller.signal.aborted || mine !== run.current) return;
//                 setState({ result: EMPTY, loading: false, error: err instanceof Error ? err.message : 'Search is unavailable right now.', settledFor: q });
//             }
//         }, delay);
//         return () => {
//             clearTimeout(timer);
//             controller.abort();
//         };
//     }, [query, catalogue, search, limit, delay, minLength]);

//     return state;
// }


import { useEffect, useRef, useState } from 'react';
import type { ShopProduct } from '@/types/shop';

export type SearchProduct = Pick<
    ShopProduct,
    'id' | 'slug' | 'name' | 'sku' | 'brand' | 'category' | 'image' | 'price' | 'currency' | 'inStock'
>;

export type SearchFn = (q: string) => Promise<{ items: SearchProduct[]; total: number }>;

interface Options {
    catalogue?: ShopProduct[];
    search?: SearchFn;
    debounceMs?: number;
}

interface SearchState {
    result: { items: SearchProduct[]; total: number };
    loading: boolean;
    error: string | null;
    settledFor: string;
}

const EMPTY: SearchState = {
    result: { items: [], total: 0 },
    loading: false,
    error: null,
    settledFor: '',
};

/**
 * Debounced search hook.
 * - If `search` is provided → calls it (server-side).
 * - Otherwise → filters the local `catalogue` array by name + sku + brand.
 */
export function useProductSearch(query: string, opts: Options = {}): SearchState {
    const { catalogue, search, debounceMs = 250 } = opts;
    const [state, setState] = useState<SearchState>(EMPTY);
    const reqIdRef = useRef(0);

    useEffect(() => {
        const trimmed = query.trim();
        const reqId = ++reqIdRef.current;

        if (trimmed.length < 2) {
            setState({ ...EMPTY, settledFor: trimmed });
            return;
        }

        const timer = setTimeout(async () => {
            setState((s) => ({ ...s, loading: true, error: null }));

            try {
                let items: SearchProduct[];
                let total: number;

                if (search) {
                    // Server-side
                    const result = await search(trimmed);
                    items = result.items;
                    total = result.total;
                } else {
                    // Client-side fallback over the catalogue
                    const lower = trimmed.toLowerCase();
                    const matches = (catalogue ?? []).filter((p) => {
                        const name  = (p.name  ?? '').toLowerCase();
                        const sku   = (p.sku ?? '').toLowerCase();
                        const brand = (p.brand ?? '').toLowerCase();
                        return name.includes(lower) || sku.includes(lower) || brand.includes(lower);
                    });

                    // Prefix matches first
                    const prefix = matches.filter((p) => {
                        const name = (p.name ?? '').toLowerCase();
                        const sku  = (p.sku ?? '').toLowerCase();
                        return name.startsWith(lower) || sku.startsWith(lower);
                    });
                    const rest = matches.filter((p) => !prefix.includes(p));

                    items = [...prefix, ...rest].slice(0, 8);
                    total = matches.length;
                }

                if (reqId === reqIdRef.current) {
                    setState({ result: { items, total }, loading: false, error: null, settledFor: trimmed });
                }
            } catch (err) {
                if (reqId === reqIdRef.current) {
                    setState({
                        result: { items: [], total: 0 },
                        loading: false,
                        error: 'Could not search right now. Please try again.',
                        settledFor: trimmed,
                    });
                }
            }
        }, debounceMs);

        return () => clearTimeout(timer);
    }, [query, search, catalogue, debounceMs]);

    return state;
}
