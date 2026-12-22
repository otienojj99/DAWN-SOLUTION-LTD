import type { BundleItem, CategoryOption, ProductErrors, ProductFormData, SpecRow, VariantAttribute, VariantRow } from '@/types/admin-product';

/* ---------- small helpers ---------- */

export interface ApiCategoryNode {
    id: number;
    name: string;
    slug: string;
    path: string;
    level: number;         // 1-based from DB
    has_children: boolean;
    is_leaf: boolean;
    children?: ApiCategoryNode[];
}

let counter = 0;
/** Client-side id for rows (not sent to the server). */
export function uid(prefix = 'row'): string {
    counter += 1;
    return `${prefix}-${counter}-${Math.random().toString(36).slice(2, 7)}`;
}

export function slugify(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

const num = (v: string): number => (v.trim() === '' ? NaN : Number(v));
export const isBlank = (v: string) => v.trim() === '';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/* ---------- defaults ---------- */

export function emptyProduct(): ProductFormData {
    return {
        name: '', slug: '', sku: '', barcode: '', type: 'simple',
        category_id: '', brand_id: '',
        short_description: '', long_description: '', specifications: [], warranty_info: '',
        price: '', compare_at_price: '', cost_price: '', price_usd: '', compare_at_price_usd: '',
        stock_quantity: '0', low_stock_threshold: '5', track_inventory: true, allow_backorder: false,
        weight: '', dim_length: '', dim_width: '', dim_height: '',
        images: [], primary_image_id: '',
        variant_attributes: [], variants: [], default_variant_key: '',
        bundle_items: [], bundle_price: '',
        is_active: true, is_featured: false, is_best_seller: false, published_at: '',
        meta_title: '', meta_description: '', admin_notes: '',
    };
}

/* ---------- specification label suggestions ---------- */

const COMPUTERS = ['Processor', 'Memory', 'Storage', 'Display', 'OS', 'Graphics', 'Warranty'];
const ACCESSORIES = ['Brand', 'Model', 'Type', 'Connectivity', 'Colour'];
const PRINTERS = ['Type', 'Print Speed', 'Connectivity', 'Paper Size'];
const MONITORS = ['Size', 'Panel', 'Resolution', 'Refresh Rate', 'Ports'];

/** Labels offered in the specification Label box for the chosen category group. Admin can still type any label. */
export function suggestedSpecLabels(group?: string): string[] {
    switch (group) {
        case 'laptops':
        case 'desktops':
            return COMPUTERS;
        case 'monitors':
            return MONITORS;
        case 'printers':
            return PRINTERS;
        case 'accessories':
            return ACCESSORIES;
        default:
            return [...new Set([...COMPUTERS, ...ACCESSORIES])];
    }
}

/* ---------- variants ---------- */

/** Every combination of the attributes' values, in order: [16GB,32GB] x [512GB,1TB] gives 4 rows. */
export function combinations(attributes: VariantAttribute[]): string[][] {
    const usable = attributes.filter((a) => a.name.trim() && a.values.length > 0);
    if (usable.length === 0) return [];
    return usable.reduce<string[][]>((acc, attr) => acc.flatMap((combo) => attr.values.map((v) => [...combo, v])), [[]]);
}

export function variantSku(parentSku: string, options: string[]): string {
    return [parentSku.trim().toUpperCase(), ...options.map((o) => slugify(o).toUpperCase())].filter(Boolean).join('-');
}

/**
 * Rebuilds the variant matrix after attributes change, keeping what the admin
 * already typed (SKU, price, stock) for combinations that still exist.
 * Prices start at the base price.
 */
export function regenerateVariants(attributes: VariantAttribute[], previous: VariantRow[], parentSku: string, basePrice: string): VariantRow[] {
    const old = new Map(previous.map((v) => [v.key, v]));
    return combinations(attributes).map((options) => {
        const key = options.join('|');
        const kept = old.get(key);
        return kept ?? { key, options, sku: variantSku(parentSku, options), price: basePrice, stock: '' };
    });
}

/* ---------- bundle ---------- */

export function componentsTotal(items: BundleItem[]): number {
    return items.reduce((sum, i) => sum + i.price * (Number(i.quantity) || 0), 0);
}

/** 95% of the components total, rounded to the shilling. */
export function suggestedBundlePrice(items: BundleItem[]): number {
    return Math.round(componentsTotal(items) * 0.95);
}

/* ---------- validation ---------- */

/** Mirrors the rules in the field spec. The server must enforce all of them again (and uniqueness of slug and SKU). */
export function validateProduct(d: ProductFormData): ProductErrors {
    const e: ProductErrors = {};
    const name = d.name.trim();
    if (name.length < 2 || name.length > 200) e.name = 'Enter a name of 2 to 200 characters.';
    if (d.slug && !/^[a-z0-9-]+$/.test(d.slug)) e.slug = 'Use only lowercase letters, numbers and hyphens.';
    if (isBlank(d.sku) || d.sku.trim().length > 100) e.sku = 'Enter a SKU of up to 100 characters.';
    if (d.barcode.length > 100) e.barcode = 'Barcode can be at most 100 characters.';
    if (!d.category_id) e.category_id = 'Choose a category.';
    if (d.short_description.length > 500) e.short_description = 'Keep the short description under 500 characters.';
    if (d.warranty_info.length > 100) e.warranty_info = 'Warranty info can be at most 100 characters.';
    d.specifications.forEach((s) => {
        if (!isBlank(s.value) && isBlank(s.label)) e[`spec-${s.id}`] = 'Add a label for this value.';
        if (!isBlank(s.label) && isBlank(s.value)) e[`spec-${s.id}`] = 'Add a value for this label.';
    });

    const price = num(d.price);
    if (isBlank(d.price) || Number.isNaN(price) || price < 0) e.price = 'Enter the selling price (0 or more).';
    if (!isBlank(d.compare_at_price)) {
        const c = num(d.compare_at_price);
        if (Number.isNaN(c) || (!Number.isNaN(price) && c < price)) e.compare_at_price = 'The "was" price must be equal to or more than the price.';
    }
    for (const key of ['cost_price', 'price_usd', 'compare_at_price_usd'] as const) {
        if (!isBlank(d[key]) && !(num(d[key]) >= 0)) e[key] = 'Enter 0 or more.';
    }

    if (d.track_inventory) {
        if (d.type !== 'variable') {
            const s = num(d.stock_quantity);
            if (!Number.isInteger(s) || s < 0) e.stock_quantity = 'Enter a whole number, 0 or more.';
        }
        const t = num(d.low_stock_threshold);
        if (!Number.isInteger(t) || t < 0) e.low_stock_threshold = 'Enter a whole number, 0 or more.';
    }

    if (!isBlank(d.weight) && !(num(d.weight) >= 0)) e.weight = 'Enter 0 or more.';
    for (const key of ['dim_length', 'dim_width', 'dim_height'] as const) {
        if (!isBlank(d[key]) && !(num(d[key]) >= 0)) e.dimensions = 'Dimensions must be 0 or more.';
    }

    if (d.images.length === 0) e.images = 'Add at least one image.';
    else if (d.images.some((i) => i.file.size > MAX_IMAGE_BYTES || !IMAGE_TYPES.includes(i.file.type))) e.images = 'Images must be JPG, PNG or WebP and 2 MB or smaller.';

    if (d.type === 'variable') {
        if (d.variant_attributes.filter((a) => a.name.trim()).length === 0) e.variant_attributes = 'Add at least one attribute to vary on.';
        else if (d.variant_attributes.some((a) => a.name.trim() && a.values.length === 0)) e.variant_attributes = 'Give every attribute at least one value.';
        if (d.variants.length === 0) e.variants = 'Add attribute values to generate variants.';
        else {
            d.variants.forEach((v) => {
                const s = num(v.stock);
                if (!Number.isInteger(s) || s < 0) e[`variant-stock-${v.key}`] = 'Whole number, 0 or more.';
                if (isBlank(v.price) || !(num(v.price) >= 0)) e[`variant-price-${v.key}`] = '0 or more.';
                if (isBlank(v.sku)) e[`variant-sku-${v.key}`] = 'Required.';
            });
            const skus = d.variants.map((v) => v.sku.trim().toLowerCase());
            d.variants.forEach((v) => {
                if (skus.filter((s) => s === v.sku.trim().toLowerCase()).length > 1) e[`variant-sku-${v.key}`] = 'Duplicate SKU.';
            });
            if (!d.variants.some((v) => v.key === d.default_variant_key)) e.default_variant = 'Choose a default variant.';
        }
    }

    if (d.type === 'bundle') {
        if (d.bundle_items.length === 0) e.bundle_items = 'Add at least one product to the bundle.';
        else if (d.bundle_items.some((i) => !Number.isInteger(Number(i.quantity)) || Number(i.quantity) < 1)) e.bundle_items = 'Every quantity must be a whole number, 1 or more.';
        if (isBlank(d.bundle_price) || !(num(d.bundle_price) >= 0)) e.bundle_price = 'Enter the bundle price.';
    }

    if (d.meta_title.length > 200) e.meta_title = 'Meta title can be at most 200 characters.';
    if (d.meta_description.length > 300) e.meta_description = 'Meta description can be at most 300 characters.';
    return e;
}

/* ---------- send to the server ---------- */

/**
 * The shape posted to Laravel. Numbers become numbers, specifications and
 * dimensions become the JSON the spec asks for, and images keep their order
 * (sort_order) and which one is primary. Files travel as multipart form data
 * (Inertia switches to it automatically when a File is present).
 *
 * Price on a bundle is the bundle price; on a variable product each variant
 * has its own price and `price` is the base price.
 */
export function toPayload(d: ProductFormData) {
    const n = (v: string) => (isBlank(v) ? null : Number(v));
    const specs: Pick<SpecRow, 'label' | 'value'>[] = d.specifications.filter((s) => !isBlank(s.label) && !isBlank(s.value)).map(({ label, value }) => ({ label: label.trim(), value: value.trim() }));
    const hasDims = [d.dim_length, d.dim_width, d.dim_height].some((v) => !isBlank(v));
    return {
        name: d.name.trim(),
        slug: d.slug || slugify(d.name),
        sku: d.sku.trim(),
        barcode: d.barcode.trim() || null,
        type: d.type,
        category_id: d.category_id,
        brand_id: d.brand_id || null,
        short_description: d.short_description.trim() || null,
        long_description: d.long_description.trim() || null,
        specifications: specs,
        warranty_info: d.warranty_info.trim() || null,
        price: d.type === 'bundle' ? Number(d.bundle_price) : Number(d.price),
        compare_at_price: n(d.compare_at_price),
        cost_price: n(d.cost_price),
        price_usd: n(d.price_usd),
        compare_at_price_usd: n(d.compare_at_price_usd),
        track_inventory: d.track_inventory,
        allow_backorder: d.allow_backorder,
        stock_quantity: d.track_inventory && d.type !== 'variable' ? Number(d.stock_quantity) : null,
        low_stock_threshold: d.track_inventory ? Number(d.low_stock_threshold) : null,
        weight: n(d.weight),
        dimensions: hasDims ? { length: n(d.dim_length), width: n(d.dim_width), height: n(d.dim_height) } : null,
        images: d.images.map((img, index) => ({ file: img.file, alt: img.alt.trim() || null, is_primary: img.id === d.primary_image_id, sort_order: index })),
        variants:
            d.type === 'variable'
                ? d.variants.map((v) => ({
                      sku: v.sku.trim(),
                      name: v.options.join(' / '), 
                      attributes: Object.fromEntries(d.variant_attributes.filter((a) => a.name.trim() && a.values.length).map((a, i) => [a.name.trim(), v.options[i]])),
                      price: Number(v.price),
                      stock_quantity: Number(v.stock),
                      is_default: v.key === d.default_variant_key,
                  }))
                : [],
        bundle_items: d.type === 'bundle' ? d.bundle_items.map((i) => ({ component_product_id: i.productId, quantity: Number(i.quantity) })) : [],
        is_active: d.is_active,
        is_featured: d.is_featured,
        is_best_seller: d.is_best_seller,
        published_at: d.published_at || null,
        meta_title: d.meta_title.trim() || null,
        meta_description: d.meta_description.trim() || null,
        admin_notes: d.admin_notes.trim() || null,
    };
}

/** Flattens the category tree into the indented list the Category select shows. */
export function categoryOptions(tree: ApiCategoryNode[]): CategoryOption[] {
    return tree.flatMap((node) => {
        const base: CategoryOption = {
            id: node.path,
            numericId: node.id,
            label: node.name,
            depth: node.level - 1,                                   // 1-based → 0-based
            leaf: !(node.children?.length),                          // leaf = no children
            group: node.path.split('/')[0],
        };
        return node.children?.length
            ? [base, ...categoryOptions(node.children)]
            : [base];
    });
}
