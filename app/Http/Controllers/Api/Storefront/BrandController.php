<?php

namespace App\Http\Controllers\Api\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Brands;
use App\Models\Category;
use App\Models\Products;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BrandController extends Controller
{
    public function show(string $slug, Request $request): Response
    {
        $brand = Brands::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        $path         = $request->route('path') ?? '';
        $categoryPath = $path === '' ? [] : explode('/', $path);

        // All visible products from this brand
        $products = Products::query()
            ->visible()
            ->where('brand_id', $brand->id)
            ->with(['brand:id,name,slug', 'category:id,name,slug,path', 'primaryImage', 'promotions'])
            ->get();

        // Category tree (same shape as shop page)
        $tree = Category::query()
            ->active()
            ->parents()
            ->ordered()
            ->with([
                'children' => fn ($q) => $q->active()->ordered()->with([
                    'children' => fn ($q2) => $q2->active()->ordered(),
                ]),
            ])
            ->get();

        return Inertia::render('storefront/brands/show', [
            'brand' => [
                'id'          => $brand->id,
                'name'        => $brand->name,
                'slug'        => $brand->slug,
                'logoUrl'     => $brand->logo_url,
                'website'     => $brand->website,
                'description' => $brand->description,
                'tagline'     => $brand->tagline ?? "Genuine {$brand->name} products from an authorised reseller.",
            ],
            'products'      => $products->map(fn (Products $p) => $this->mapProduct($p))->values()->all(),
            'tree'          => $this->mapTree($tree),
            'categoryPath'  => $categoryPath,
            'initialSearch' => $request->getQueryString() ?? '',
        ]);
    }

    protected function mapProduct(Products $p): array
    {
        $spec = collect($p->specifications ?? [])
            ->mapWithKeys(fn ($s) => [$s['label'] ?? '' => $s['value'] ?? ''])
            ->all();

        $ram     = preg_replace('/\s*RAM$/i', '', trim($spec['Memory'] ?? ''));
        $storage = preg_replace('/\s*(SSD|HDD|NVMe|eMMC).*$/i', '', trim($spec['Storage'] ?? ''));
        $display = trim($spec['Display'] ?? '');
        $screen  = preg_match('/[\d.]+/', $display, $m) ? $m[0] . '"' : '';

        $attributes = array_filter([
            'processor'  => trim($spec['Processor'] ?? ''),
            'ram'        => $ram,
            'storage'    => $storage,
            'screenSize' => $screen,
            'gpu'        => trim($spec['Graphics'] ?? ''),
            'os'         => trim($spec['OS'] ?? ''),
        ], fn ($v) => $v !== '');

        $rootSlug = $p->category?->path ? explode('/', $p->category->path)[0] : '';
        $rootName = match ($rootSlug) {
            'laptops'            => 'Laptops',
            'desktops'           => 'Desktops',
            'components'         => 'Components',
            'servers-networking' => 'Servers & Networking',
            'accessories'        => 'Accessories',
            'printers'           => 'Printers',
            default              => $p->category?->name ?? 'Other',
        };

        $data = [
            'id'           => (string) $p->id,
            'slug'         => $p->slug,
            'name'         => $p->name,
            'brand'        => $p->brand?->name ?? 'Unknown',
            'category'     => $rootName,
            'categoryPath' => $p->category ? explode('/', $p->category->path) : [],
            'image'        => $p->primaryImage->first()?->url,
            'price'        => (float) $p->effective_price,
            'oldPrice'     => $p->compare_at_price !== null ? (float) $p->compare_at_price : null,
            'currency'     => 'KES',
            'specs'        => $p->specifications ?? [],
            'rating'       => null,
            'reviewCount'  => null,
            'inStock'      => $p->is_in_stock,
            'stockCount'   => $p->stock_quantity,
            'bestSeller'   => (bool) $p->is_best_seller,
            'attributes'   => $attributes,
            'addedAt'      => ($p->published_at ?? $p->created_at)->toIso8601String(),
            'sold'         => 0,
        ];

        if ($badge = $p->badge) {
            $data['badge'] = $badge;
        }

        return $data;
    }

    protected function mapTree($nodes): array
    {
        return $nodes->map(fn (Category $c) => [
            'slug'     => $c->slug,
            'label'    => $c->name,
            'short'    => $this->shortName($c->name),
            'heading'  => $c->name,
            'children' => $c->children->isNotEmpty() ? $this->mapTree($c->children) : [],
        ])->values()->all();
    }

    protected function shortName(string $name): string
    {
        foreach (['HP ', 'Dell ', 'Lenovo ', 'Asus ', 'Apple ', 'Acer ', 'MSI ', 'Samsung '] as $prefix) {
            if (str_starts_with($name, $prefix)) {
                return trim(substr($name, strlen($prefix)));
            }
        }
        return $name;
    }
}