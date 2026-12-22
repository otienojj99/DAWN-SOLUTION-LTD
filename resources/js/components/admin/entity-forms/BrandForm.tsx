import { useRef } from 'react';
import { NumberField, SectionCard, TextAreaField, TextField, Toggle } from '../product-form/controls';
import { FormFrame } from './FormFrame';
import { ImageUpload } from './ImageUpload';
import { useEntityForm } from '@/hooks/useEntityForm';
import { brandPayload, emptyBrand, validateBrand } from '../../../lib/entity-forms';
import type { BrandFormData } from '../../../lib/entity-forms';
import { slugify } from '@/lib/product-form';

const ORDER = ['name', 'slug', 'logo', 'banner_image', 'tagline', 'website', 'description', 'country', 'sort_order'];
const LABELS: Record<string, string> = { name: 'Name', slug: 'Slug', tagline: 'Tagline', website: 'Website', country: 'Country', sort_order: 'Sort order', logo: 'Logo', banner_image: 'Banner' };

export function BrandForm({ action = '/admin/brands', cancelHref = '/admin/brands', previewOnly = false }: { action?: string; cancelHref?: string; previewOnly?: boolean }) {
    const f = useEntityForm<BrandFormData>({ initial: emptyBrand, validate: validateBrand, payload: brandPayload, action, previewOnly });
    const { data, set, errors } = f;
    const slugTouched = useRef(false);
    return (
        <FormFrame key={f.formKey} label="Create brand" errors={errors} fieldLabel={(k) => LABELS[k] ?? k} onJump={f.focusField} saved={f.saved} dirty={f.dirty} processing={f.processing} submitLabel="Create brand" anotherLabel="Create & add another" cancelHref={cancelHref} onSubmit={(m) => f.submit(m, ORDER)}>
            <SectionCard id="identity" number={1} title="Identity" description="The brand name and its web address.">
                <div className="grid gap-5 md:grid-cols-2">
                    <TextField label="Brand name" name="name" required maxLength={120} value={data.name} error={errors.name} placeholder="e.g. Lenovo" onChange={(e) => set({ name: e.target.value, ...(slugTouched.current ? {} : { slug: slugify(e.target.value) }) })} />
                    <TextField label="Slug" name="slug" value={data.slug} error={errors.slug} hint="Used in /brands/{slug}. Created from the name; you can edit it." placeholder="lenovo" onChange={(e) => { slugTouched.current = true; set({ slug: e.target.value.toLowerCase() }); }} />
                </div>
            </SectionCard>
            <SectionCard id="media" number={2} title="Media" description="Logo for the brand strip, banner for the brand page.">
                <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
                    <ImageUpload label="Logo" name="logo" shape="logo" value={data.logo} onChange={(logo) => set({ logo })} error={errors.logo} hint="PNG or SVG with a transparent or white background." />
                    <ImageUpload label="Banner image" name="banner_image" shape="wide" value={data.banner} onChange={(banner) => set({ banner })} error={errors.banner_image} hint="Landscape. Shown at the top of the brand page." />
                </div>
            </SectionCard>
            <SectionCard id="content" number={3} title="Content" description="What visitors read on the brand page.">
                <div className="grid gap-5">
                    <TextField label="Tagline" name="tagline" maxLength={300} value={data.tagline} error={errors.tagline} hint="One line shown on the brand landing page." onChange={(e) => set({ tagline: e.target.value.replace(/\s*[\r\n]+\s*/g, ' ') })} />
                    <TextAreaField label="Description" name="description" rows={4} value={data.description} hint="The longer brand story." onChange={(e) => set({ description: e.target.value })} />
                    <TextField label="Website" name="website" type="url" inputMode="url" value={data.website} error={errors.website} placeholder="https://www.lenovo.com" onChange={(e) => set({ website: e.target.value })} />
                </div>
            </SectionCard>
            <SectionCard id="meta" number={4} title="Meta" description="Extra details and ordering.">
                <div className="grid gap-5 md:grid-cols-2">
                    <TextField label="Country" name="country" value={data.country} error={errors.country} placeholder="USA, China, Japan" onChange={(e) => set({ country: e.target.value })} />
                    <NumberField label="Sort order" name="sort_order" step="1" min="0" value={data.sort_order} error={errors.sort_order} hint="Lower numbers come first in the brand strip." onChange={(e) => set({ sort_order: e.target.value })} />
                </div>
            </SectionCard>
            <SectionCard id="visibility" number={5} title="Visibility" description="Where this brand appears.">
                <div className="grid gap-3 md:grid-cols-2">
                    <Toggle label="Active" description="Off hides the brand everywhere." checked={data.is_active} onChange={(v) => set({ is_active: v })} />
                    <Toggle label="Featured" description="Appears in the featured brand strip." checked={data.is_featured} onChange={(v) => set({ is_featured: v })} />
                </div>
            </SectionCard>
        </FormFrame>
    );
}
