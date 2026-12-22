import { router } from '@inertiajs/react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppLink } from '../AppLink';
import { SectionNumbers } from './controls';
import { BundleSection, MediaSection, VariantsSection } from './sections-b';
import { ContentSection, IdentitySection, InternalSection, InventorySection, OrganizationSection, PricingSection, SeoSection, ShippingSection, VisibilitySection } from './sections-a';
import { emptyProduct, toPayload, validateProduct } from '@/lib/product-form';
import type { BrandOption, CategoryOption, ProductErrors, ProductFormData, ProductHit } from '@/types/admin-product';

interface ProductFormProps {
    categories: CategoryOption[];
    brands: BrandOption[];
    /** Where the form is posted. */
    action?: string;
    cancelHref?: string;
    previewOnly?: boolean;
    /** Bundle search. Laravel: fetch(`/admin/products/search?q=${q}`).then(r => r.json()). */
    onSearchProducts: (query: string) => Promise<ProductHit[]>;
}

const SECTION_LABELS: Record<string, string> = {
    identity: 'Identity', organization: 'Organization', content: 'Content', pricing: 'Pricing', inventory: 'Inventory', shipping: 'Shipping',
    media: 'Media', variants: 'Variants', bundle: 'Bundle components', visibility: 'Visibility', seo: 'SEO', internal: 'Internal',
};

/** Which section each error belongs to, to scroll there when the field itself can't take focus. */
function sectionOf(key: string): string {
    if (['name', 'slug', 'sku', 'barcode'].includes(key)) return 'identity';
    if (['category_id', 'brand_id'].includes(key)) return 'organization';
    if (['short_description', 'long_description', 'warranty_info'].includes(key) || key.startsWith('spec-')) return 'content';
    if (['price', 'compare_at_price', 'cost_price', 'price_usd', 'compare_at_price_usd'].includes(key)) return 'pricing';
    if (['stock_quantity', 'low_stock_threshold'].includes(key)) return 'inventory';
    if (['weight', 'dimensions'].includes(key)) return 'shipping';
    if (key.startsWith('images')) return 'media';
    if (key.startsWith('variant') || key === 'default_variant') return 'variants';
    if (key.startsWith('bundle')) return 'bundle';
    if (key.startsWith('meta_')) return 'seo';
    if (key === 'published_at') return 'visibility';
    return 'identity';
}

const FIELD_ORDER = ['identity', 'organization', 'content', 'pricing', 'inventory', 'shipping', 'media', 'variants', 'bundle', 'visibility', 'seo', 'internal'];

export function ProductForm({ categories, brands, action = '/admin/products', cancelHref = '/admin/products', previewOnly = false, onSearchProducts }: ProductFormProps) {
    const [data, setData] = useState<ProductFormData>(emptyProduct);
    const [clientErrors, setClientErrors] = useState<ProductErrors>({});
    const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState<null | 'save' | 'another'>(null);
    const [saved, setSaved] = useState('');
    const [formKey, setFormKey] = useState(0);
    const submittingRef = useRef(false);
    const initial = useRef(JSON.stringify(emptyProduct()));

    const set = useCallback((patch: Partial<ProductFormData>) => {
        setData((d) => ({ ...d, ...patch }));
        // Clear errors for fields being edited; they re-appear on the next submit if still wrong.
        setClientErrors((e) => (Object.keys(e).length ? {} : e));
        setServerErrors((e) => (Object.keys(e).length ? {} : e));
    }, []);

    const errors: ProductErrors = { ...serverErrors, ...clientErrors };
    const errorKeys = Object.keys(errors);

    const dirty = useMemo(() => JSON.stringify({ ...data, images: [] }) !== initial.current.replace(/"images":\[[^\]]*\]/, '"images":[]') || data.images.length > 0, [data]);

    // Warn before leaving with unsaved work: browser close/refresh and Inertia visits.
    const dirtyRef = useRef(dirty);
    dirtyRef.current = dirty;
    useEffect(() => {
        const beforeUnload = (e: BeforeUnloadEvent) => { if (dirtyRef.current && !submittingRef.current) { e.preventDefault(); e.returnValue = ''; } };
        window.addEventListener('beforeunload', beforeUnload);
        const off = router.on('before', (event) => {
            if (dirtyRef.current && !submittingRef.current && !window.confirm('You have unsaved changes. Leave this page?')) event.preventDefault();
        });
        return () => { window.removeEventListener('beforeunload', beforeUnload); if (typeof off === 'function') off(); };
    }, []);

    const sections = FIELD_ORDER.filter((id) => (id === 'variants' ? data.type === 'variable' : id === 'bundle' ? data.type === 'bundle' : true));
    const numbers = useMemo(() => Object.fromEntries(sections.map((id, i) => [id, i + 1])), [sections.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

    function focusFirst(errs: ProductErrors) {
        const keys = Object.keys(errs);
        const first = FIELD_ORDER.flatMap((sec) => keys.filter((k) => sectionOf(k) === sec))[0];
        if (!first) return;
        requestAnimationFrame(() => {
            const el = document.getElementById(`pf-${first}`) ?? document.querySelector<HTMLElement>(`#${sectionOf(first)} input, #${sectionOf(first)} select, #${sectionOf(first)} textarea`);
            const usable = el && !(el as HTMLInputElement).hidden && el.getAttribute('type') !== 'file';
            if (usable) el!.focus({ preventScroll: false });
            else document.getElementById(sectionOf(first))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    function submit(mode: 'save' | 'another') {
        if (processing) return;
        setSaved('');
        const found = validateProduct(data);
        setClientErrors(found);
        if (Object.keys(found).length > 0) return focusFirst(found);

        if (previewOnly) {
            if (mode === 'another') {
                data.images.forEach((i) => URL.revokeObjectURL(i.preview));
                setData(emptyProduct());
                setFormKey((k) => k + 1);
                setSaved('Preview saved locally. You can add another; nothing was sent to the server.');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                initial.current = JSON.stringify(data);
                setData({ ...data });
                setSaved('Preview saved locally. Nothing was sent to the server.');
            }
            return;
        }

        setProcessing(mode);
        submittingRef.current = true;
        router.post(action, { ...toPayload(data), redirect_to: mode === 'another' ? 'create' : 'index' } as never, {
            forceFormData: true,
            preserveScroll: true,
            onError: (errs: Record<string, string>) => {
                const flat = { ...errs };
                setServerErrors(flat);
                focusFirst(flat);
            },
            onSuccess: () => {
                if (mode === 'another') {
                    data.images.forEach((i) => URL.revokeObjectURL(i.preview));
                    setData(emptyProduct());
                    setFormKey((k) => k + 1);
                    setSaved('Product created. You can add another.');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            },
            onFinish: () => { setProcessing(null); submittingRef.current = false; },
        });
    }

    // Section navigation highlight.
    const [active, setActive] = useState('identity');
    useEffect(() => {
        const els = sections.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
        if (typeof IntersectionObserver === 'undefined') return;
        const io = new IntersectionObserver((entries) => {
            const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
            if (visible) setActive(visible.target.id);
        }, { rootMargin: '-20% 0px -65% 0px' });
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [sections.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

    const props = { data, set, errors };
    const busy = processing !== null;

    return (
        <SectionNumbers.Provider value={numbers}>
            <form key={formKey} noValidate onSubmit={(e) => { e.preventDefault(); submit('save'); }} aria-label="Create product">
                <p className="sr-only" role="status" aria-live="polite">{saved}</p>
                {saved && <div className="mb-5 rounded-lg border border-[#B7E4C7] bg-[#EAF8EF] px-4 py-3 text-[13.5px] font-semibold text-[#1B6B3A]">{saved}</div>}

                {errorKeys.length > 0 && (
                    <div role="alert" className="mb-5 flex gap-3 rounded-xl border border-[#F3B6B6] bg-[#FFF5F5] p-4">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C0292B]" aria-hidden="true" />
                        <div className="min-w-0">
                            <p className="text-[14px] font-extrabold text-[#8F1D1F]">Please fix {errorKeys.length === 1 ? '1 problem' : `${errorKeys.length} problems`} before saving</p>
                            <ul className="mt-1.5 space-y-0.5 text-[13px] text-[#8F1D1F]">
                                {errorKeys.slice(0, 6).map((k) => (
                                    <li key={k}><button type="button" onClick={() => focusFirst({ [k]: errors[k] })} className="text-left underline-offset-2 hover:underline">{errors[k]} <span className="text-[#B05A5C]">({SECTION_LABELS[sectionOf(k)]})</span></button></li>
                                ))}
                                {errorKeys.length > 6 && <li>and {errorKeys.length - 6} more.</li>}
                            </ul>
                        </div>
                    </div>
                )}

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_220px]">
                    <div className="min-w-0 space-y-5">
                        <IdentitySection {...props} />
                        <OrganizationSection {...props} categories={categories} brands={brands} />
                        <ContentSection {...props} categories={categories} />
                        <PricingSection {...props} />
                        <InventorySection {...props} />
                        <ShippingSection {...props} />
                        <MediaSection {...props} />
                        {data.type === 'variable' && <VariantsSection {...props} />}
                        {data.type === 'bundle' && <BundleSection {...props} onSearch={onSearchProducts} />}
                        <VisibilitySection {...props} />
                        <SeoSection {...props} />
                        <InternalSection {...props} />
                    </div>

                    <nav aria-label="On this page" className="hidden xl:block">
                        <div className="sticky top-24 rounded-2xl border border-[#E4E7EC] bg-white p-3">
                            <p className="px-2 pb-2 text-[11.5px] font-bold uppercase tracking-wider text-[#8A93A3]">On this page</p>
                            <ol className="space-y-0.5">
                                {sections.map((id) => (
                                    <li key={id}>
                                        <a href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); setActive(id); }} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold ${active === id ? 'bg-[#EAF0F9] text-[#325A96]' : 'text-[#5B6470] hover:bg-[#F4F6F9]'}`}>
                                            <span className="w-4 text-right text-[11.5px] tabular-nums opacity-70">{numbers[id]}</span>
                                            {SECTION_LABELS[id]}
                                            {Object.keys(errors).some((k) => sectionOf(k) === id) && <span className="ml-auto h-2 w-2 rounded-full bg-[#E14B4B]" aria-label="has errors" />}
                                        </a>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </nav>
                </div>

                <div className="sticky bottom-3 z-20 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E7EC] bg-white/95 px-4 py-3 shadow-[0_8px_30px_rgba(21,43,77,0.14)] backdrop-blur sm:px-5">
                    <p className="text-[12.5px] text-[#5B6470]" aria-live="polite">
                        {dirty ? <span className="inline-flex items-center gap-1.5 font-semibold text-[#8A6100]"><span className="h-2 w-2 rounded-full bg-[#FAB40A]" aria-hidden="true" />Unsaved changes</span> : 'No changes yet'}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        <AppLink href={cancelHref} className="rounded-lg px-4 py-2.5 text-[13px] font-bold text-[#5B6470] hover:bg-[#F4F6F9]">Cancel</AppLink>
                        <button type="button" disabled={busy} onClick={() => submit('another')} className="inline-flex items-center gap-2 rounded-lg border border-[#325A96] bg-white px-4 py-2.5 text-[13px] font-bold text-[#325A96] hover:bg-[#EAF0F9] disabled:cursor-not-allowed disabled:opacity-60">
                            {processing === 'another' && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                            Create &amp; add another
                        </button>
                        <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-[#325A96] px-5 py-2.5 text-[13px] font-bold text-white hover:bg-[#152B4D] disabled:cursor-not-allowed disabled:opacity-60">
                            {processing === 'save' && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                            {processing === 'save' ? 'Creating...' : 'Create product'}
                        </button>
                    </div>
                </div>
            </form>
        </SectionNumbers.Provider>
    );
}
