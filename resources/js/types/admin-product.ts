export type ProductType = 'simple' | 'variable' | 'bundle';

export interface SpecRow {
    id: string;
    label: string;
    value: string;
}

export interface ImageItem {
    id: string;
    file: File;
    /** Object URL for the preview. Created in the browser only. */
    preview: string;
    alt: string;
}

export interface VariantAttribute {
    id: string;
    name: string;
    values: string[];
}

export interface VariantRow {
    /** Stable key from the attribute values, e.g. "16GB|512GB". Used to keep edits when the matrix is regenerated. */
    key: string;
    sku: string;
    /** Same order as the attributes. */
    options: string[];
    price: string;
    stock: string;
}

export interface BundleItem {
    productId: string;
    name: string;
    sku: string;
    price: number;
    quantity: string;
}

/** A product returned by the bundle search (`/admin/products/search?q=`). */
export interface ProductHit {
    id: string;
    name: string;
    sku: string;
    price: number;
    type: ProductType;
}

export interface CategoryOption {
    id: string;
    numericId: number;
    label: string;
    /** 0 = top level. */
    depth: number;
    /** Leaf categories are the ones products should live in. */
    leaf: boolean;
    /** Key used to pick suggested specification labels: 'laptops', 'monitors'... */
    group?: string;
}

export interface BrandOption {
    id: string;
    name: string;
}

/** Everything the form edits. Text and number fields are strings while typing and are converted when sent. */
export interface ProductFormData {
    name: string;
    slug: string;
    sku: string;
    barcode: string;
    type: ProductType;
    category_id: string;
    brand_id: string;
    short_description: string;
    long_description: string;
    specifications: SpecRow[];
    warranty_info: string;
    price: string;
    compare_at_price: string;
    cost_price: string;
    price_usd: string;
    compare_at_price_usd: string;
    stock_quantity: string;
    low_stock_threshold: string;
    track_inventory: boolean;
    allow_backorder: boolean;
    weight: string;
    dim_length: string;
    dim_width: string;
    dim_height: string;
    images: ImageItem[];
    primary_image_id: string;
    variant_attributes: VariantAttribute[];
    variants: VariantRow[];
    default_variant_key: string;
    bundle_items: BundleItem[];
    bundle_price: string;
    is_active: boolean;
    is_featured: boolean;
    is_best_seller: boolean;
    published_at: string;
    meta_title: string;
    meta_description: string;
    admin_notes: string;
}

export type ProductErrors = Partial<Record<string, string>>;
