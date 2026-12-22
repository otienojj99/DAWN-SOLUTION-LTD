import { ArrowDown, ArrowUp, GripVertical, ImagePlus, Loader2, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { inputBase, SectionCard, TagInput } from './controls';
import type { SectionProps } from './sections-a';
import { componentsTotal, IMAGE_TYPES, MAX_IMAGE_BYTES, regenerateVariants, suggestedBundlePrice, uid } from '@/lib/product-form';
import { formatPrice } from '@/lib/format';
import type { ImageItem, ProductHit, VariantAttribute } from '@/types/admin-product';

/* ---------------- 7. Media ---------------- */

export function MediaSection({ data, set, errors }: SectionProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const dragFrom = useRef<number | null>(null);
    const [over, setOver] = useState(false);
    const [rejected, setRejected] = useState<string[]>([]);
    const [live, setLive] = useState('');
    // Latest images, so unmount cleanup can free the preview URLs.
    const imagesRef = useRef<ImageItem[]>(data.images);
    imagesRef.current = data.images;
    useEffect(() => () => imagesRef.current.forEach((i) => URL.revokeObjectURL(i.preview)), []);

    function addFiles(list: FileList | File[]) {
        const problems: string[] = [];
        const added: ImageItem[] = [];
        for (const file of Array.from(list)) {
            if (!IMAGE_TYPES.includes(file.type)) problems.push(`${file.name}: only JPG, PNG or WebP.`);
            else if (file.size > MAX_IMAGE_BYTES) problems.push(`${file.name}: larger than 2 MB.`);
            else added.push({ id: uid('img'), file, preview: URL.createObjectURL(file), alt: '' });
        }
        setRejected(problems);
        if (added.length) {
            const images = [...data.images, ...added];
            set({ images, primary_image_id: data.primary_image_id || images[0].id });
            setLive(`${added.length} image${added.length > 1 ? 's' : ''} added.`);
        }
    }

    function move(from: number, to: number) {
        if (to < 0 || to >= data.images.length || from === to) return;
        const next = [...data.images];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        set({ images: next });
        setLive(`Image moved to position ${to + 1}.`);
    }

    function remove(id: string) {
        const item = data.images.find((i) => i.id === id);
        if (item) URL.revokeObjectURL(item.preview);
        const images = data.images.filter((i) => i.id !== id);
        set({ images, primary_image_id: data.primary_image_id === id ? images[0]?.id ?? '' : data.primary_image_id });
    }

    return (
        <SectionCard id="media" number={7} title="Media" description="At least one image. The starred image is the main one.">
            <div
                onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true); } }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); setOver(false); addFiles(e.dataTransfer.files); } }}
                className={`rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors motion-reduce:transition-none ${over ? 'border-[#325A96] bg-[#EAF0F9]' : errors.images ? 'border-[#E14B4B] bg-[#FFF5F5]' : 'border-[#D5DAE1] bg-[#FAFBFC]'}`}
            >
                <ImagePlus className="mx-auto h-8 w-8 text-[#325A96]" aria-hidden="true" />
                <p className="mt-2 text-[13.5px] font-bold text-[#152B4D]">Drag images here, or</p>
                <button type="button" onClick={() => inputRef.current?.click()} className="mt-2 rounded-lg bg-[#325A96] px-4 py-2 text-[13px] font-bold text-white hover:bg-[#152B4D]">Choose files</button>
                <p className="mt-2 text-[12px] text-[#5B6470]">JPG, PNG or WebP, up to 2 MB each.</p>
                <input ref={inputRef} id="pf-images" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ''; }} />
            </div>
            {errors.images && <p id="pf-images-error" role="alert" className="mt-2 text-[12px] font-semibold text-[#C0292B]">{errors.images}</p>}
            {rejected.length > 0 && (
                <ul role="alert" className="mt-2 space-y-0.5 text-[12px] font-semibold text-[#C0292B]">{rejected.map((r) => <li key={r}>{r}</li>)}</ul>
            )}
            <p className="sr-only" aria-live="polite">{live}</p>

            {data.images.length > 0 && (
                <ol className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {data.images.map((img, i) => {
                        const primary = img.id === data.primary_image_id;
                        return (
                            <li
                                key={img.id}
                                draggable
                                onDragStart={(e) => { dragFrom.current = i; e.dataTransfer.effectAllowed = 'move'; }}
                                onDragOver={(e) => { if (dragFrom.current !== null) e.preventDefault(); }}
                                onDrop={(e) => { if (dragFrom.current !== null) { e.preventDefault(); move(dragFrom.current, i); dragFrom.current = null; } }}
                                onDragEnd={() => (dragFrom.current = null)}
                                className={`rounded-xl border bg-white p-2.5 ${primary ? 'border-[#FAB40A] ring-1 ring-[#FAB40A]' : 'border-[#E4E7EC]'}`}
                            >
                                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#F4F5F7]">
                                    <img src={img.preview} alt={img.alt || `Product image ${i + 1}`} className="h-full w-full object-contain" />
                                    {primary && <span className="absolute left-2 top-2 rounded bg-[#FAB40A] px-2 py-0.5 text-[11px] font-extrabold text-[#152B4D]">Main</span>}
                                    <GripVertical className="absolute right-2 top-2 h-4 w-4 cursor-grab text-[#5B6470]" aria-hidden="true" />
                                </div>
                                <label className="mt-2 block">
                                    <span className="sr-only">Alt text for image {i + 1}</span>
                                    <input value={img.alt} placeholder="Alt text (describe the image)" onChange={(e) => set({ images: data.images.map((x) => (x.id === img.id ? { ...x, alt: e.target.value } : x)) })} className={`${inputBase} h-9 border-[#D5DAE1] px-2.5 text-[12.5px]`} />
                                </label>
                                <div className="mt-2 flex items-center justify-between gap-1">
                                    <button type="button" aria-pressed={primary} onClick={() => set({ primary_image_id: img.id })} className={`inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-[12px] font-bold ${primary ? 'bg-[#FFF4D6] text-[#8A6100]' : 'text-[#5B6470] hover:bg-[#F4F5F7]'}`}>
                                        <Star className={`h-3.5 w-3.5 ${primary ? 'fill-[#FAB40A] text-[#FAB40A]' : ''}`} aria-hidden="true" />
                                        {primary ? 'Main image' : 'Set as main'}
                                    </button>
                                    <div className="flex items-center">
                                        <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move image ${i + 1} earlier`} className="rounded-md p-1.5 text-[#5B6470] hover:bg-[#F4F5F7] disabled:opacity-30"><ArrowUp className="h-4 w-4" aria-hidden="true" /></button>
                                        <button type="button" onClick={() => move(i, i + 1)} disabled={i === data.images.length - 1} aria-label={`Move image ${i + 1} later`} className="rounded-md p-1.5 text-[#5B6470] hover:bg-[#F4F5F7] disabled:opacity-30"><ArrowDown className="h-4 w-4" aria-hidden="true" /></button>
                                        <button type="button" onClick={() => remove(img.id)} aria-label={`Remove image ${i + 1}`} className="rounded-md p-1.5 text-[#5B6470] hover:bg-[#FDECEC] hover:text-[#C0292B]"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ol>
            )}
        </SectionCard>
    );
}

/* ---------------- 8. Variants ---------------- */

const ATTRIBUTE_PRESETS = ['RAM', 'Storage', 'Color'];

export function VariantsSection({ data, set, errors }: SectionProps) {
    const attrs = data.variant_attributes;

    function apply(next: VariantAttribute[]) {
        const variants = regenerateVariants(next, data.variants, data.sku, data.price);
        const keep = variants.some((v) => v.key === data.default_variant_key);
        set({ variant_attributes: next, variants, default_variant_key: keep ? data.default_variant_key : variants[0]?.key ?? '' });
    }
    const updateAttr = (id: string, patch: Partial<VariantAttribute>) => apply(attrs.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    const updateVariant = (key: string, patch: Partial<{ sku: string; price: string; stock: string }>) => set({ variants: data.variants.map((v) => (v.key === key ? { ...v, ...patch } : v)) });
    const named = attrs.filter((a) => a.name.trim() && a.values.length);

    return (
        <SectionCard id="variants" number={8} title="Variants" description="Define the options, and a row is created for every combination.">
            <div className="space-y-3">
                {attrs.map((a, i) => (
                    <div key={a.id} className="grid gap-3 rounded-xl border border-[#E4E7EC] bg-[#FAFBFC] p-3 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-start">
                        <div>
                            <label htmlFor={`pf-attr-${a.id}`} className="mb-1.5 block text-[13px] font-bold text-[#152B4D]">Attribute {i + 1}</label>
                            <input id={`pf-attr-${a.id}`} value={a.name} placeholder="e.g. RAM" onChange={(e) => updateAttr(a.id, { name: e.target.value })} className={`${inputBase} h-10 border-[#D5DAE1] px-3`} />
                        </div>
                        <TagInput label="Values" name={`attr-values-${a.id}`} values={a.values} onChange={(values) => updateAttr(a.id, { values })} placeholder="Type a value and press Enter" />
                        <button type="button" onClick={() => apply(attrs.filter((x) => x.id !== a.id))} aria-label={`Remove attribute ${a.name || i + 1}`} className="flex h-10 w-10 items-center justify-center self-end rounded-lg border border-[#D5DAE1] bg-white text-[#5B6470] hover:border-[#E14B4B] hover:text-[#C0292B]"><X className="h-4 w-4" aria-hidden="true" /></button>
                    </div>
                ))}
            </div>
            {errors.variant_attributes && <p role="alert" className="mt-2 text-[12px] font-semibold text-[#C0292B]">{errors.variant_attributes}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => apply([...attrs, { id: uid('attr'), name: '', values: [] }])} className="inline-flex items-center gap-1.5 rounded-lg border border-[#325A96] px-3.5 py-2 text-[13px] font-bold text-[#325A96] hover:bg-[#325A96] hover:text-white"><Plus className="h-4 w-4" aria-hidden="true" />Add attribute</button>
                {ATTRIBUTE_PRESETS.filter((p) => !attrs.some((a) => a.name.toLowerCase() === p.toLowerCase())).map((p) => (
                    <button key={p} type="button" onClick={() => apply([...attrs, { id: uid('attr'), name: p, values: [] }])} className="rounded-full border border-[#D5DAE1] px-3 py-1.5 text-[12.5px] font-semibold text-[#5B6470] hover:border-[#325A96] hover:text-[#325A96]">+ {p}</button>
                ))}
            </div>

            {data.variants.length > 0 && (
                <div className="mt-6">
                    <div className="mb-2 flex items-baseline justify-between">
                        <h3 className="text-[13px] font-bold text-[#152B4D]">{data.variants.length} variant{data.variants.length > 1 ? 's' : ''}</h3>
                        <p className="text-[12px] text-[#5B6470]">SKUs are built from the parent SKU; you can edit them.</p>
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-[#E4E7EC]">
                        <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
                            <thead className="bg-[#F4F6F9] text-[11.5px] uppercase tracking-wide text-[#5B6470]">
                                <tr>
                                    <th scope="col" className="px-3 py-2.5 font-bold">Default</th>
                                    {named.map((a) => <th key={a.id} scope="col" className="px-3 py-2.5 font-bold">{a.name}</th>)}
                                    <th scope="col" className="px-3 py-2.5 font-bold">SKU</th>
                                    <th scope="col" className="px-3 py-2.5 font-bold">Price (KSh)</th>
                                    <th scope="col" className="px-3 py-2.5 font-bold">Stock</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.variants.map((v) => (
                                    <tr key={v.key} className="border-t border-[#EEF0F4] align-top">
                                        <td className="px-3 py-2.5"><input type="radio" name="default_variant" checked={data.default_variant_key === v.key} onChange={() => set({ default_variant_key: v.key })} aria-label={`Make ${v.options.join(' ')} the default variant`} className="h-4 w-4 accent-[#325A96]" /></td>
                                        {v.options.map((o, i) => <td key={i} className="px-3 py-2.5 font-semibold text-[#152B4D]">{o}</td>)}
                                        <td className="px-3 py-2"><CellInput label={`SKU for ${v.options.join(' ')}`} value={v.sku} error={errors[`variant-sku-${v.key}`]} onChange={(x) => updateVariant(v.key, { sku: x })} /></td>
                                        <td className="px-3 py-2"><CellInput label={`Price for ${v.options.join(' ')}`} type="number" value={v.price} error={errors[`variant-price-${v.key}`]} onChange={(x) => updateVariant(v.key, { price: x })} /></td>
                                        <td className="px-3 py-2"><CellInput label={`Stock for ${v.options.join(' ')}`} type="number" value={v.stock} error={errors[`variant-stock-${v.key}`]} onChange={(x) => updateVariant(v.key, { stock: x })} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {errors.default_variant && <p role="alert" className="mt-2 text-[12px] font-semibold text-[#C0292B]">{errors.default_variant}</p>}
                </div>
            )}
            {errors.variants && data.variants.length === 0 && <p role="alert" className="mt-3 text-[12px] font-semibold text-[#C0292B]">{errors.variants}</p>}
        </SectionCard>
    );
}

function CellInput({ label, value, onChange, error, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; error?: string; type?: string }) {
    return (
        <>
            <input aria-label={label} aria-invalid={!!error || undefined} type={type} min={type === 'number' ? 0 : undefined} step={type === 'number' ? 'any' : undefined} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputBase} h-9 px-2.5 ${error ? 'border-[#E14B4B]' : 'border-[#D5DAE1]'}`} />
            {error && <p role="alert" className="mt-1 text-[11.5px] font-semibold text-[#C0292B]">{error}</p>}
        </>
    );
}

/* ---------------- 9. Bundle ---------------- */

export function BundleSection({ data, set, errors, onSearch }: SectionProps & { onSearch: (query: string) => Promise<ProductHit[]> }) {
    const [query, setQuery] = useState('');
    const [hits, setHits] = useState<ProductHit[]>([]);
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState('');
    const [searched, setSearched] = useState(false);
    const seq = useRef(0);

    useEffect(() => {
        const q = query.trim();
        if (q.length < 2) { setHits([]); setSearched(false); return; }
        const mine = ++seq.current;
        setBusy(true);
        const t = setTimeout(() => {
            onSearch(q)
                .then((r) => { if (mine === seq.current) { setHits(r); setSearched(true); setNote(''); } })
                .catch(() => { if (mine === seq.current) { setHits([]); setNote('Product search failed. Try again.'); } })
                .finally(() => { if (mine === seq.current) setBusy(false); });
        }, 250);
        return () => clearTimeout(t);
    }, [query, onSearch]);

    function add(hit: ProductHit) {
        if (hit.type === 'bundle') return setNote(`${hit.name} is a bundle. A bundle cannot contain another bundle.`);
        if ((data.sku && hit.sku.toLowerCase() === data.sku.trim().toLowerCase()) || (data.slug && hit.id === data.slug)) return setNote('A bundle cannot contain itself.');
        if (data.bundle_items.some((i) => i.productId === hit.id)) return setNote(`${hit.name} is already in this bundle.`);
        setNote('');
        set({ bundle_items: [...data.bundle_items, { productId: hit.id, name: hit.name, sku: hit.sku, price: hit.price, quantity: '1' }] });
        setQuery('');
        setHits([]);
    }

    const total = componentsTotal(data.bundle_items);
    const suggested = suggestedBundlePrice(data.bundle_items);

    return (
        <SectionCard id="bundle" number={9} title="Bundle components" description="Add the products that make up this bundle.">
            <label htmlFor="pf-bundle-search" className="mb-1.5 block text-[13px] font-bold text-[#152B4D]">Search products</label>
            <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A93A3]" aria-hidden="true" />
                <input id="pf-bundle-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a name, e.g. keyboard" autoComplete="off" className={`${inputBase} h-10 border-[#D5DAE1] pl-9 pr-9`} />
                {busy && <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#8A93A3] motion-reduce:animate-none" aria-hidden="true" />}
            </div>
            <div aria-live="polite">
                {note && <p className="mt-2 text-[12.5px] font-semibold text-[#C0292B]">{note}</p>}
                {searched && !busy && hits.length === 0 && !note && <p className="mt-2 text-[12.5px] text-[#5B6470]">No products match "{query}".</p>}
            </div>
            {hits.length > 0 && (
                <ul className="mt-2 divide-y divide-[#EEF0F4] overflow-hidden rounded-lg border border-[#E4E7EC]">
                    {hits.map((h) => (
                        <li key={h.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                            <div className="min-w-0"><p className="truncate text-[13.5px] font-semibold text-[#152B4D]">{h.name}</p><p className="text-[12px] text-[#5B6470]">{h.sku} · {formatPrice(h.price)}</p></div>
                            <button type="button" onClick={() => add(h)} className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#EAF0F9] px-3 py-1.5 text-[12.5px] font-bold text-[#325A96] hover:bg-[#325A96] hover:text-white"><Plus className="h-3.5 w-3.5" aria-hidden="true" />Add</button>
                        </li>
                    ))}
                </ul>
            )}

            {data.bundle_items.length > 0 ? (
                <ul className="mt-5 divide-y divide-[#EEF0F4] rounded-xl border border-[#E4E7EC]">
                    {data.bundle_items.map((it) => (
                        <li key={it.productId} className="flex flex-wrap items-center gap-3 px-4 py-3">
                            <div className="min-w-0 flex-1 basis-48"><p className="truncate text-[13.5px] font-semibold text-[#152B4D]">{it.name}</p><p className="text-[12px] text-[#5B6470]">{it.sku} · {formatPrice(it.price)} each</p></div>
                            <label className="flex items-center gap-2 text-[12.5px] font-semibold text-[#5B6470]">Qty
                                <input type="number" min={1} step={1} aria-label={`Quantity of ${it.name}`} value={it.quantity} onChange={(e) => set({ bundle_items: data.bundle_items.map((x) => (x.productId === it.productId ? { ...x, quantity: e.target.value } : x)) })} className={`${inputBase} h-9 w-20 border-[#D5DAE1] px-2.5`} />
                            </label>
                            <p className="w-28 text-right text-[13.5px] font-bold tabular-nums text-[#152B4D]">{formatPrice(it.price * (Number(it.quantity) || 0))}</p>
                            <button type="button" onClick={() => set({ bundle_items: data.bundle_items.filter((x) => x.productId !== it.productId) })} aria-label={`Remove ${it.name}`} className="rounded-md p-1.5 text-[#5B6470] hover:bg-[#FDECEC] hover:text-[#C0292B]"><X className="h-4 w-4" aria-hidden="true" /></button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-5 rounded-lg border border-dashed border-[#D5DAE1] px-4 py-5 text-center text-[12.5px] text-[#5B6470]">No components yet. Search above to add products.</p>
            )}
            {errors.bundle_items && <p role="alert" className="mt-2 text-[12px] font-semibold text-[#C0292B]">{errors.bundle_items}</p>}

            <div className="mt-5 grid gap-4 rounded-xl bg-[#F4F6F9] p-4 sm:grid-cols-2">
                <div>
                    <p className="text-[12px] font-semibold uppercase tracking-wide text-[#5B6470]">Components total</p>
                    <p data-testid="bundle-total" className="mt-1 text-[20px] font-extrabold tabular-nums text-[#152B4D]">{formatPrice(total)}</p>
                </div>
                <div>
                    <label htmlFor="pf-bundle_price" className="text-[13px] font-bold text-[#152B4D]">Bundle price <span className="text-[#E14B4B]" aria-hidden="true">*</span></label>
                    <div className="relative mt-1.5">
                        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[12.5px] font-bold text-[#5B6470]">KSh</span>
                        <input id="pf-bundle_price" type="number" min={0} step="0.01" value={data.bundle_price} aria-invalid={!!errors.bundle_price || undefined} onChange={(e) => set({ bundle_price: e.target.value })} className={`${inputBase} h-10 pl-11 pr-3 ${errors.bundle_price ? 'border-[#E14B4B]' : 'border-[#D5DAE1]'}`} />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-[#5B6470]">
                        Suggested (95%): <strong className="text-[#152B4D]">{formatPrice(suggested)}</strong>
                        <button type="button" disabled={data.bundle_items.length === 0} onClick={() => set({ bundle_price: String(suggested) })} className="font-bold text-[#325A96] hover:underline disabled:cursor-not-allowed disabled:text-[#9AA3AF] disabled:no-underline">Use suggested</button>
                    </div>
                    {errors.bundle_price && <p role="alert" className="mt-1 text-[12px] font-semibold text-[#C0292B]">{errors.bundle_price}</p>}
                </div>
            </div>
        </SectionCard>
    );
}
