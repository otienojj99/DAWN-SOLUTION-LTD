import { useMemo, useRef } from 'react';
import { NumberField, SectionCard, SelectField, TextAreaField, TextField, Toggle } from '../product-form/controls';
import { FormFrame } from './FormFrame';
import { ImageUpload } from './ImageUpload';
import { useEntityForm } from '@/hooks/useEntityForm';
import { categoryPayload, emptyCategory, levelOf, MAX_LEVEL, parentChoices, validateCategory } from '../../../lib/entity-forms';
import type { CategoryFormData } from '../../../lib/entity-forms';
import { slugify } from '@/lib/product-form';
import type { CategoryOption } from '@/types/admin-product';

const ORDER = ['name', 'slug', 'parent_id', 'image_alt', 'sort_order'];
const LABELS: Record<string, string> = { name: 'Name', slug: 'Slug', parent_id: 'Parent', image_alt: 'Image alt text', sort_order: 'Sort order', image: 'Image', banner_image: 'Banner' };

interface Props {
    /** The whole category tree, flattened (see categoryOptions()). */
    categories: CategoryOption[];
    category?: CategoryFormData;
    action?: string;
    method?: 'post' | 'put';
    cancelHref?: string;
    previewOnly?: boolean;
    /** Set when editing: the category's own id, its level, and how many levels sit below it. */
    editing?: { id: string; level: number; subtreeLevels: number };
}

export function CategoryForm({ categories, category, action = '/admin/categories', method = 'post', cancelHref = '/admin/categories', previewOnly = false, editing }: Props) {
    const f = useEntityForm<CategoryFormData>({ initial: () => category ?? emptyCategory(), validate: (d) => validateCategory(d, categories, editing), payload: (d) => categoryPayload(d, categories, !!editing), action, method, previewOnly });
    const { data, set, errors } = f;
    const slugTouched = useRef(false);
    const navTouched = useRef(false);

    const choices = useMemo(() => parentChoices(categories, editing), [categories, editing]);
    const level = editing && editing.level === MAX_LEVEL && !data.parent_id ? editing.level : levelOf(data.parent_id, categories);
    const parentLocked = editing?.level === MAX_LEVEL; // a level-3 category keeps its parent
    const menusMatter = level < MAX_LEVEL;

    function chooseParent(parent_id: string) {
        const lvl = levelOf(parent_id, categories);
        // Top-level categories go in the navigation by default; sub-categories do not.
        set({ parent_id, ...(navTouched.current ? {} : { show_in_nav: lvl === 1 }) });
    }

    return (
        <FormFrame key={f.formKey} label="Create category" errors={errors} fieldLabel={(k) => LABELS[k] ?? k} onJump={f.focusField} saved={f.saved} dirty={f.dirty} processing={f.processing} submitLabel="Create category" anotherLabel="Create & add another" cancelHref={cancelHref} onSubmit={(m) => f.submit(m, ORDER)}>
            <SectionCard id="identity" number={1} title="Identity" description="The name, web address and where it sits in the tree.">
                <div className="grid gap-5 md:grid-cols-2">
                    <TextField label="Category name" name="name" required maxLength={150} value={data.name} error={errors.name} placeholder="e.g. Business Laptops" onChange={(e) => set({ name: e.target.value, ...(slugTouched.current ? {} : { slug: slugify(e.target.value) }) })} />
                    <TextField label="Slug" name="slug" value={data.slug} error={errors.slug} hint="Used in /shop/{slug}. Must be unique within its parent." placeholder="business-laptops" onChange={(e) => { slugTouched.current = true; set({ slug: e.target.value.toLowerCase() }); }} />
                    <SelectField
                        className="md:col-span-2"
                        label="Parent category"
                        name="parent_id"
                        value={data.parent_id}
                        error={errors.parent_id}
                        disabled={parentLocked}
                        hint={parentLocked ? 'Level 3 categories keep their parent. Move the category from the category list instead.' : `Leave empty for a top-level category. This will be a level ${level} category (the tree goes 3 levels deep).`}
                        onChange={(e) => chooseParent(e.target.value)}
                    >
                        <option value="">Top-level category</option>
                        {choices.map((c) => (
                            <option key={c.id} value={c.id}>
                                {'    '.repeat(c.depth)}{c.depth > 0 ? '└ ' : ''}{c.label}
                            </option>
                        ))}
                    </SelectField>
                </div>
            </SectionCard>
            <SectionCard id="media" number={2} title="Media" description="The round image on the homepage and the banner on the category page.">
                <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
                    <div className="space-y-4">
                        <ImageUpload label="Category image" name="image" shape="circle" value={data.image} onChange={(image) => set({ image })} error={errors.image} hint="Square. Shown as a circle in Shop by Category." />
                        <TextField label="Image alt text" name="image_alt" maxLength={200} value={data.image_alt} error={errors.image_alt} onChange={(e) => set({ image_alt: e.target.value })} />
                    </div>
                    <ImageUpload label="Banner image" name="banner_image" shape="wide" value={data.banner} onChange={(banner) => set({ banner })} error={errors.banner_image} hint="Landscape. Shown at the top of the category page." />
                </div>
            </SectionCard>
            <SectionCard id="content" number={3} title="Content" description="The introduction on the category page.">
                <TextAreaField label="Description" name="description" rows={3} value={data.description} onChange={(e) => set({ description: e.target.value })} />
            </SectionCard>
            <SectionCard id="ordering" number={4} title="Ordering">
                <div className="max-w-xs"><NumberField label="Sort order" name="sort_order" step="1" min="0" value={data.sort_order} error={errors.sort_order} hint="Lower numbers come first." onChange={(e) => set({ sort_order: e.target.value })} /></div>
            </SectionCard>
            <SectionCard id="visibility" number={5} title="Visibility" description="Where this category appears.">
                <div className="grid gap-3 md:grid-cols-2">
                    <div className="md:col-span-2"><Toggle label="Active" description="Off hides the category everywhere." checked={data.is_active} onChange={(v) => set({ is_active: v })} /></div>
                    <Toggle label="Show in navigation" description="Appears in the top navigation row." disabled={!menusMatter} checked={menusMatter && data.show_in_nav} onChange={(v) => { navTouched.current = true; set({ show_in_nav: v }); }} />
                    <Toggle label="Featured" description='Appears as a circle in "Shop by Category" on the homepage.' disabled={!menusMatter} checked={menusMatter && data.is_featured} onChange={(v) => set({ is_featured: v })} />
                    {!menusMatter && <p className="text-[12.5px] text-[#5B6470] md:col-span-2">Only top-level and second-level categories appear in navigation and on the homepage.</p>}
                </div>
            </SectionCard>
        </FormFrame>
    );
}
