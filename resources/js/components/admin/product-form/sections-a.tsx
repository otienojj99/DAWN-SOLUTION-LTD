import { Plus, X } from 'lucide-react';
import { useId, useMemo, useRef } from 'react';
import { NumberField, SearchableSelect, SectionCard, SelectField, TextAreaField, TextField, Toggle } from './controls';
import { isBlank, slugify, suggestedSpecLabels, uid } from '@/lib/product-form';
import type { BrandOption, CategoryOption, ProductErrors, ProductFormData } from '@/types/admin-product';

export interface SectionProps {
    data: ProductFormData;
    set: (patch: Partial<ProductFormData>) => void;
    errors: ProductErrors;
}

const TYPE_HELP: Record<ProductFormData['type'], string> = {
    simple: 'One product with one price and one stock count.',
    variable: 'Options such as RAM or storage, each with its own SKU, price and stock.',
    bundle: 'Several existing products sold together at one price.',
};

export function IdentitySection({ data, set, errors }: SectionProps) {
    // The slug follows the name until the admin edits it by hand.
    const slugTouched = useRef(false);
    return (
        <SectionCard id="identity" number={1} title="Identity" description="How this product is named and found.">
            <div className="grid gap-5 md:grid-cols-2">
                <TextField className="md:col-span-2" label="Product name" name="name" required maxLength={200} value={data.name} error={errors.name} placeholder="e.g. Dell Latitude 5440 14-inch Laptop" onChange={(e) => set({ name: e.target.value, ...(slugTouched.current ? {} : { slug: slugify(e.target.value) }) })} />
                <TextField label="Slug" name="slug" value={data.slug} error={errors.slug} hint="Used in the product web address. Created from the name; you can edit it." placeholder="dell-latitude-5440" onChange={(e) => { slugTouched.current = true; set({ slug: e.target.value.toLowerCase() }); }} />
                <TextField label="SKU" name="sku" required value={data.sku} error={errors.sku} hint="Your own unique stock code." placeholder="DL-5440-I5" onChange={(e) => set({ sku: e.target.value })} />
                <TextField label="Barcode" name="barcode" value={data.barcode} error={errors.barcode} hint="EAN, UPC or serial prefix. Optional." onChange={(e) => set({ barcode: e.target.value })} />
                <SelectField label="Product type" name="type" value={data.type} hint={TYPE_HELP[data.type]} onChange={(e) => set({ type: e.target.value as ProductFormData['type'] })}>
                    <option value="simple">Simple</option>
                    <option value="variable">Variable (has options)</option>
                    <option value="bundle">Bundle</option>
                </SelectField>
            </div>
        </SectionCard>
    );
}

export function OrganizationSection({ data, set, errors, categories, brands }: SectionProps & { categories: CategoryOption[]; brands: BrandOption[] }) {
    const chosen = categories.find((c) => String(c.numericId) === data.category_id)
    return (
        <SectionCard id="organization" number={2} title="Organization" description="Where customers will find it.">
            <div className="grid gap-5 md:grid-cols-2">
                <SelectField
                    label="Category"
                    name="category_id"
                    required
                    value={data.category_id}
                    error={errors.category_id}
                    hint={chosen && !chosen.leaf ? 'This is a parent category. Prefer the most specific one below it.' : 'Pick the most specific category.'}
                    onChange={(e) => set({ category_id: e.target.value })}
                >
                    <option value="">Select a category</option>
                    {categories.map((c) => (
                        <option key={c.id} value={String(c.numericId)}>
                            {'    '.repeat(c.depth)}
                            {c.depth > 0 ? '└ ' : ''}
                            {c.label}
                            {c.leaf ? '' : ' (parent)'}
                        </option>
                    ))}
                </SelectField>
                <SearchableSelect label="Brand" name="brand_id" options={brands.map((b) => ({ id: b.id, label: b.name }))} value={data.brand_id} onChange={(id) => set({ brand_id: id })} placeholder="Search brands..." emptyLabel="No brand" hint="Optional, but recommended for brand pages and filters." />
            </div>
        </SectionCard>
    );
}

export function ContentSection({ data, set, errors, categories }: SectionProps & { categories: CategoryOption[] }) {
    const listId = useId();
    const group = categories.find((c) => String(c.numericId) === data.category_id)?.group;
    const labels = useMemo(() => suggestedSpecLabels(group), [group]);
    const update = (id: string, patch: Partial<{ label: string; value: string }>) => set({ specifications: data.specifications.map((s) => (s.id === id ? { ...s, ...patch } : s)) });

    return (
        <SectionCard id="content" number={3} title="Content" description="What customers read on the product page.">
            <div className="grid gap-5">
                <TextAreaField label="Short description" name="short_description" rows={2} maxLength={500} value={data.short_description} error={errors.short_description} hint="Shown on product cards." onChange={(e) => set({ short_description: e.target.value })} />
                <TextAreaField label="Full description" name="long_description" rows={8} value={data.long_description} onChange={(e) => set({ long_description: e.target.value })} hint="Plain text. Separate paragraphs with a blank line." />

                <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                        <div>
                            <p className="text-[13px] font-bold text-[#152B4D]">Specifications</p>
                            <p className="text-[12px] text-[#5B6470]">Label and value pairs shown as a table. {group ? 'Label suggestions match the category.' : 'Choose a category for label suggestions.'}</p>
                        </div>
                    </div>
                    <datalist id={listId}>{labels.map((l) => <option key={l} value={l} />)}</datalist>
                    {data.specifications.length === 0 && <p className="rounded-lg border border-dashed border-[#D5DAE1] px-4 py-5 text-center text-[12.5px] text-[#5B6470]">No specifications yet.</p>}
                    <ul className="space-y-2">
                        {data.specifications.map((s, i) => (
                            <li key={s.id}>
                                <div className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
                                    <input aria-label={`Specification ${i + 1} label`} list={listId} value={s.label} placeholder="Label" onChange={(e) => update(s.id, { label: e.target.value })} className="h-10 min-w-0 rounded-lg border border-[#D5DAE1] bg-white px-3 text-[13.5px] outline-none focus:border-[#325A96] focus:ring-2 focus:ring-[#325A96]/15" />
                                    <button type="button" onClick={() => set({ specifications: data.specifications.filter((x) => x.id !== s.id) })} aria-label={`Remove specification ${i + 1}`} className="order-2 flex h-10 w-10 items-center justify-center rounded-lg border border-[#D5DAE1] text-[#5B6470] hover:border-[#E14B4B] hover:text-[#C0292B] sm:order-3">
                                        <X className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                    <input aria-label={`Specification ${i + 1} value`} value={s.value} placeholder="Value" onChange={(e) => update(s.id, { value: e.target.value })} className="order-3 col-span-2 h-10 min-w-0 rounded-lg border border-[#D5DAE1] bg-white px-3 text-[13.5px] outline-none focus:border-[#325A96] focus:ring-2 focus:ring-[#325A96]/15 sm:order-2 sm:col-span-1" />
                                </div>
                                {errors[`spec-${s.id}`] && <p role="alert" className="mt-1 text-[12px] font-semibold text-[#C0292B]">{errors[`spec-${s.id}`]}</p>}
                            </li>
                        ))}
                    </ul>
                    <button type="button" onClick={() => set({ specifications: [...data.specifications, { id: uid('spec'), label: '', value: '' }] })} className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#325A96] px-3.5 py-2 text-[13px] font-bold text-[#325A96] hover:bg-[#325A96] hover:text-white">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add specification
                    </button>
                </div>

                <TextField label="Warranty information" name="warranty_info" maxLength={100} value={data.warranty_info} error={errors.warranty_info} placeholder="e.g. 1 year manufacturer warranty" onChange={(e) => set({ warranty_info: e.target.value })} />
            </div>
        </SectionCard>
    );
}

export function PricingSection({ data, set, errors }: SectionProps) {
    const price = Number(data.type === 'bundle' ? data.bundle_price : data.price);
    const showEffective = !isBlank(data.type === 'bundle' ? data.bundle_price : data.price) && Number.isFinite(price);
    return (
        <SectionCard id="pricing" number={4} title="Pricing" description="Amounts in Kenya shillings, excluding VAT.">
            <div className="grid gap-5 md:grid-cols-3">
                {data.type === 'bundle' ? (
                    <p className="rounded-lg bg-[#EAF0F9] px-4 py-3 text-[12.5px] text-[#1E3A66] md:col-span-3">The selling price of a bundle is set in the Bundle section. Variable products set a price per variant, and the price below is the starting value.</p>
                ) : (
                    <NumberField label={data.type === 'variable' ? 'Base price' : 'Price'} name="price" required prefix="KSh" step="0.01" min="0" value={data.price} error={errors.price} onChange={(e) => set({ price: e.target.value })} />
                )}
                <NumberField label="Compare-at price" name="compare_at_price" prefix="KSh" step="0.01" min="0" value={data.compare_at_price} error={errors.compare_at_price} hint="The old price shown crossed out." onChange={(e) => set({ compare_at_price: e.target.value })} />
                <NumberField label="Cost price" name="cost_price" prefix="KSh" step="0.01" min="0" value={data.cost_price} error={errors.cost_price} hint="Internal. Never shown to customers." onChange={(e) => set({ cost_price: e.target.value })} />
                <NumberField label="Price (USD)" name="price_usd" prefix="USD" step="0.01" min="0" value={data.price_usd} error={errors.price_usd} hint="Optional." onChange={(e) => set({ price_usd: e.target.value })} />
                <NumberField label="Compare-at (USD)" name="compare_at_price_usd" prefix="USD" step="0.01" min="0" value={data.compare_at_price_usd} error={errors.compare_at_price_usd} hint="Optional." onChange={(e) => set({ compare_at_price_usd: e.target.value })} />
            </div>
            <p className="mt-5 rounded-lg border border-[#E4E7EC] bg-[#FAFBFC] px-4 py-3 text-[13px] text-[#5B6470]">
                Effective price after any active promotion:{' '}
                <strong className="text-[#152B4D]">{showEffective ? `KSh ${price.toLocaleString('en-KE')}` : 'enter a price'}</strong>
                <span className="ml-1 text-[12px]">(promotions are applied by the store when the product is live)</span>
            </p>
        </SectionCard>
    );
}

export function InventorySection({ data, set, errors }: SectionProps) {
    return (
        <SectionCard id="inventory" number={5} title="Inventory" description="Stock levels and what happens when it runs out.">
            <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                    <Toggle label="Track inventory" description="Turn off for services or items that are always available." checked={data.track_inventory} onChange={(v) => set({ track_inventory: v })} />
                </div>
                {data.track_inventory && (
                    <>
                        {data.type === 'variable' ? (
                            <p className="rounded-lg bg-[#EAF0F9] px-4 py-3 text-[12.5px] text-[#1E3A66]">Stock is set for each variant in the Variants section.</p>
                        ) : (
                            <NumberField label="Stock quantity" name="stock_quantity" required step="1" min="0" value={data.stock_quantity} error={errors.stock_quantity} onChange={(e) => set({ stock_quantity: e.target.value })} />
                        )}
                        <NumberField label="Low stock threshold" name="low_stock_threshold" step="1" min="0" value={data.low_stock_threshold} error={errors.low_stock_threshold} hint="Alerts you when stock falls to this number." onChange={(e) => set({ low_stock_threshold: e.target.value })} />
                    </>
                )}
                <div className="md:col-span-2">
                    <Toggle label="Allow backorders" description="Customers can still order when stock is 0." checked={data.allow_backorder} onChange={(v) => set({ allow_backorder: v })} />
                </div>
            </div>
        </SectionCard>
    );
}

export function ShippingSection({ data, set, errors }: SectionProps) {
    return (
        <SectionCard id="shipping" number={6} title="Shipping" description="Used to quote delivery.">
            <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <NumberField label="Weight (kg)" name="weight" step="0.01" min="0" value={data.weight} error={errors.weight} onChange={(e) => set({ weight: e.target.value })} />
                <fieldset>
                    <legend className="mb-1.5 text-[13px] font-bold text-[#152B4D]">Dimensions (cm)</legend>
                    <div className="grid grid-cols-3 gap-2">
                        {(['dim_length', 'dim_width', 'dim_height'] as const).map((k, i) => (
                            <input key={k} aria-label={['Length', 'Width', 'Height'][i] + ' in centimetres'} type="number" inputMode="decimal" step="0.1" min="0" placeholder={['Length', 'Width', 'Height'][i]} value={data[k]} onChange={(e) => set({ [k]: e.target.value } as Partial<ProductFormData>)} className="h-10 min-w-0 rounded-lg border border-[#D5DAE1] bg-white px-3 text-[13.5px] outline-none focus:border-[#325A96] focus:ring-2 focus:ring-[#325A96]/15" />
                        ))}
                    </div>
                    <p className="mt-1.5 text-[12px] text-[#5B6470]">Length × Width × Height, packed.</p>
                    {errors.dimensions && <p role="alert" className="mt-1 text-[12px] font-semibold text-[#C0292B]">{errors.dimensions}</p>}
                </fieldset>
            </div>
        </SectionCard>
    );
}

export function VisibilitySection({ data, set }: SectionProps) {
    return (
        <SectionCard id="visibility" number={10} title="Visibility" description="Whether and when customers can see it.">
            <div className="grid gap-3 md:grid-cols-2">
                <Toggle label="Active" description="Inactive products are hidden from the store." checked={data.is_active} onChange={(v) => set({ is_active: v })} />
                <Toggle label="Featured" description="Eligible for featured placements." checked={data.is_featured} onChange={(v) => set({ is_featured: v })} />
                <Toggle label="Best seller" description="Shows in the best sellers section." checked={data.is_best_seller} onChange={(v) => set({ is_best_seller: v })} />
                <TextField label="Publish date" name="published_at" type="datetime-local" value={data.published_at} hint="Leave blank to publish immediately." onChange={(e) => set({ published_at: e.target.value })} />
            </div>
        </SectionCard>
    );
}

export function SeoSection({ data, set, errors }: SectionProps) {
    return (
        <SectionCard id="seo" number={11} title="SEO" description="How the product appears in search results.">
            <div className="grid gap-5">
                <div>
                    <TextField label="Meta title" name="meta_title" maxLength={200} value={data.meta_title} error={errors.meta_title} onChange={(e) => set({ meta_title: e.target.value })} />
                    <button type="button" disabled={isBlank(data.name)} onClick={() => set({ meta_title: data.name.trim().slice(0, 200) })} className="mt-1.5 text-[12.5px] font-bold text-[#325A96] hover:underline disabled:cursor-not-allowed disabled:text-[#9AA3AF] disabled:no-underline">Use the product name</button>
                </div>
                <div>
                    <TextAreaField label="Meta description" name="meta_description" rows={3} maxLength={300} value={data.meta_description} error={errors.meta_description} onChange={(e) => set({ meta_description: e.target.value })} />
                    <button type="button" disabled={isBlank(data.short_description)} onClick={() => set({ meta_description: data.short_description.trim().slice(0, 300) })} className="mt-1.5 text-[12.5px] font-bold text-[#325A96] hover:underline disabled:cursor-not-allowed disabled:text-[#9AA3AF] disabled:no-underline">Use the short description</button>
                </div>
            </div>
        </SectionCard>
    );
}

export function InternalSection({ data, set }: SectionProps) {
    return (
        <SectionCard id="internal" number={12} title="Internal" description="For your team only.">
            <TextAreaField label="Admin notes" name="admin_notes" rows={3} value={data.admin_notes} hint="Never shown to customers." onChange={(e) => set({ admin_notes: e.target.value })} />
        </SectionCard>
    );
}

