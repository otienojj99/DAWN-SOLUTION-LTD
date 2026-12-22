// import { brands } from '@/data/brands';
// import { shopProducts } from '@/data/shop-products';
// import { shopTree } from '@/data/shop-tree';
// import { categoryOptions, type ApiCategoryNode } from '@/lib/product-form';
// import type { BrandOption, CategoryOption, ProductHit } from '@/types/admin-product';
// import type { CategoryNode } from '@/types/shop';

// /**
//  * Demo lists for the product form. In Laravel send these as props from the
//  * controller (categories as a flattened tree, brands, and answer
//  * GET /admin/products/search?q= with ProductHit[]).
//  */
// function toApiCategoryTree(nodes: CategoryNode[], parentPath = '', level = 1): ApiCategoryNode[] {
//     let numericId = 0;

//     const convert = (categories: CategoryNode[], path: string, depth: number): ApiCategoryNode[] =>
//         categories.map((node) => {
//             const nodePath = path ? `${path}/${node.slug}` : node.slug;
//             const children = node.children ? convert(node.children, nodePath, depth + 1) : [];

//             return {
//                 id: ++numericId,
//                 name: node.label,
//                 slug: node.slug,
//                 path: nodePath,
//                 level: depth,
//                 has_children: children.length > 0,
//                 is_leaf: children.length === 0,
//                 children,
//             };
//         });

//     return convert(nodes, parentPath, level);
// }

// export const demoCategories: CategoryOption[] = categoryOptions(toApiCategoryTree(shopTree));
// export const demoBrands: BrandOption[] = brands.map((b) => ({ id: b.id, name: b.name }));

// export function demoProductSearch(query: string): ProductHit[] {
//     const q = query.trim().toLowerCase();
//     if (!q) return [];
//     return shopProducts
//         .filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
//         .slice(0, 8)
//         .map((p) => ({ id: p.id, name: p.name, sku: p.id.toUpperCase(), price: p.price, type: 'simple' as const }));
// }
