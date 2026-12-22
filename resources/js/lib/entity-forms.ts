import { isBlank, slugify } from '@/lib/product-form';
import type { CategoryOption } from '@/types/admin-product';

/** A single uploaded image waiting to be sent. `preview` is an object URL (browser only). */
export interface UploadedImage {
    file: File | null;
    preview: string;
}

export type FormErrors = Partial<Record<string, string>>;

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const UPLOAD_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
const SLUG = /^[a-z0-9-]+$/;
const num = (v: string) => (isBlank(v) ? NaN : Number(v));

/* ---------------- Brand ---------------- */

export interface BrandFormData {
    name: string;
    slug: string;
    logo: UploadedImage | null;
    banner: UploadedImage | null;
    tagline: string;
    description: string;
    website: string;
    country: string;
    sort_order: string;
    is_active: boolean;
    is_featured: boolean;
}

export const emptyBrand = (): BrandFormData => ({ name: '', slug: '', logo: null, banner: null, tagline: '', description: '', website: '', country: '', sort_order: '0', is_active: true, is_featured: false });

export function validateBrand(d: BrandFormData): FormErrors {
    const e: FormErrors = {};
    const n = d.name.trim().length;
    if (n < 2 || n > 120) e.name = 'Enter a name of 2 to 120 characters.';
    if (d.slug && !SLUG.test(d.slug)) e.slug = 'Use only lowercase letters, numbers and hyphens.';
    if (d.tagline.length > 300) e.tagline = 'Keep the tagline under 300 characters.';
    if (!isBlank(d.website)) {
        try {
            const u = new URL(d.website.trim());
            if (!/^https?:$/.test(u.protocol)) throw new Error();
        } catch {
            e.website = 'Enter a full address starting with https://';
        }
    }
    if (d.country.length > 100) e.country = 'Country can be at most 100 characters.';
    if (!isBlank(d.sort_order) && !(Number.isInteger(num(d.sort_order)) && num(d.sort_order) >= 0)) e.sort_order = 'Enter a whole number, 0 or more.';
    return e;
}

export function brandPayload(d: BrandFormData) {
    return {
        name: d.name.trim(),
        slug: d.slug || slugify(d.name),
        logo: d.logo?.file ?? null,
        banner_image: d.banner?.file ?? null,
        tagline: d.tagline.trim() || null,
        description: d.description.trim() || null,
        website: d.website.trim() || null,
        country: d.country.trim() || null,
        sort_order: isBlank(d.sort_order) ? 0 : Number(d.sort_order),
        is_active: d.is_active,
        is_featured: d.is_featured,
    };
}

/* ---------------- Category ---------------- */

export interface CategoryFormData {
    name: string;
    slug: string;
    parent_id: string;
    image: UploadedImage | null;
    image_alt: string;
    banner: UploadedImage | null;
    description: string;
    sort_order: string;
    is_active: boolean;
    show_in_nav: boolean;
    is_featured: boolean;
}

/** New categories start top-level, and top-level categories appear in the navigation by default. */
export const emptyCategory = (): CategoryFormData => ({ name: '', slug: '', parent_id: '', image: null, image_alt: '', banner: null, description: '', sort_order: '0', is_active: true, show_in_nav: true, is_featured: false });

export const MAX_LEVEL = 3;

/** Level 1 = top-level. A category under a level-1 parent is level 2, and so on. */
export function levelOf(parentId: string, options: CategoryOption[]): number {
    if (!parentId) return 1;
    const p = options.find((o) => o.id === parentId);
    return p ? p.depth + 2 : 1;
}

/**
 * Parents the admin may pick. Only level 1 and 2 can have children. When editing, the
 * category itself and everything under it are excluded (no self or descendant parent),
 * and so is any parent that would push its subtree below level 3.
 * `subtreeLevels` = how many levels sit under the edited category (0 for a leaf or a new one).
 */
export function parentChoices(options: CategoryOption[], editing?: { id: string; subtreeLevels: number }): CategoryOption[] {
    return options.filter((o) => {
        if (editing && (o.id === editing.id || o.id.startsWith(`${editing.id}/`))) return false;
        const childLevel = o.depth + 2;
        return childLevel + (editing?.subtreeLevels ?? 0) <= MAX_LEVEL;
    });
}

export function validateCategory(d: CategoryFormData, options: CategoryOption[], editing?: { id: string; subtreeLevels: number }): FormErrors {
    const e: FormErrors = {};
    const n = d.name.trim().length;
    if (n < 2 || n > 150) e.name = 'Enter a name of 2 to 150 characters.';
    if (d.slug && !SLUG.test(d.slug)) e.slug = 'Use only lowercase letters, numbers and hyphens.';
    if (d.parent_id && !parentChoices(options, editing).some((o) => o.id === d.parent_id)) e.parent_id = 'This parent is not allowed (categories can be 3 levels deep, and not under themselves).';
    if (d.image_alt.length > 200) e.image_alt = 'Alt text can be at most 200 characters.';
    if (!isBlank(d.sort_order) && !(Number.isInteger(num(d.sort_order)) && num(d.sort_order) >= 0)) e.sort_order = 'Enter a whole number, 0 or more.';
    return e;
}

export function categoryPayload(d: CategoryFormData, options: CategoryOption[],  isEdit = false) {
    const parent = d.parent_id ? options.find((o) => o.id === d.parent_id) : null;
    const level = levelOf(d.parent_id, options);
    const menus = level < MAX_LEVEL; // level 3 never appears in navigation or "Shop by Category"
    // return {
    //     name: d.name.trim(),
    //     slug: d.slug || slugify(d.name),
    //     parent_id: parent?.numericId ?? null, 
    //     image: d.image?.file ?? null,
    //     image_alt: d.image_alt.trim() || null,
    //     banner_image: d.banner?.file ?? null,
    //     description: d.description.trim() || null,
    //     sort_order: isBlank(d.sort_order) ? 0 : Number(d.sort_order),
    //     is_active: d.is_active,
    //     show_in_nav: menus && d.show_in_nav,
    //     is_featured: menus && d.is_featured,
    // };

     const payload: Record<string, unknown> = {
        name: d.name.trim(),
        slug: d.slug || slugify(d.name),
        parent_id: parent?.numericId ?? null,          // ← numeric id, not path
        image_alt: d.image_alt.trim() || null,
        description: d.description.trim() || null,
        sort_order: isBlank(d.sort_order) ? 0 : Number(d.sort_order),
        is_active: d.is_active,
        show_in_nav: menus && d.show_in_nav,
        is_featured: menus && d.is_featured,
    };

    // Images: new File → send it. Edit mode + null value → tell the server to delete.
    if (d.image?.file) payload.image = d.image.file;
    else if (isEdit && d.image === null) payload.remove_image = true;

    if (d.banner?.file) payload.banner_image = d.banner.file;
    else if (isEdit && d.banner === null) payload.remove_banner = true;
    
    return payload;
}
