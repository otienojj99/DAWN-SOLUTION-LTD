/** 'TP-Link' → 'tp-link', 'Dawn Solution' → 'dawn-solution'. The brand page URL is `/brands/${slugifyBrand(name)}`. */
export function slugifyBrand(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
