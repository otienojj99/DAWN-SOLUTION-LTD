<?php

namespace App\Http\Controllers\Api\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Products;
use App\Models\Promotions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CategoryDealsController extends Controller {
    public function __invoke(string $categorySlug, string $promotionSlug, Request $request): Response {
         // 1. Resolve category
        $category = Category::query()
            ->where('slug', $categorySlug)
            ->where('is_active', true)
            ->with(['parent'])
            ->firstOrFail();

            // 2. Resolve promotion — must be homepage-visible
        $promotion = Promotions::query()
            ->where('slug', $promotionSlug)
            ->where('is_active', true)
            ->where('show_on_homepage', true)
            ->with(['homepageCategory:id,name,slug'])
            ->firstOrFail();

        if ($promotion->homepage_category_id !== $category->id) {
            abort(404);
        }

        $directProductIds = DB::table('product_promotions')
            ->where('promotion_id', $promotion->id)
            ->pluck('product_id')
            ->all();

        $affectedCategoryIds = collect();

        $categoryPivots = DB::table('category_promotions')
            ->where('promotion_id', $promotion->id)
            ->get(['category_id', 'include_descendants']);

        foreach ($categoryPivots as $pivot){
             $cat = Category::find($pivot->category_id);
            if (! $cat) {
                continue;
            }

            if ($pivot->include_descendants) {
                $affectedCategoryIds = $affectedCategoryIds->merge(
                    $cat->descendants()->pluck('id')
                );
            }

            $affectedCategoryIds->push($cat->id);
        }

        $affectedCategoryIds = $affectedCategoryIds->unique()->values()->all();

        // 5. Category subtree
        $descendantIds = $category->descendants()
            ->pluck('id')
            ->push($category->id);

        $hasFilters = ! empty($directProductIds) || ! empty($affectedCategoryIds);


        // 6. Products in the subtree that are affected by the promo
        $query = Products::query()
            ->visible()
            ->whereIn('category_id', $descendantIds)
            // ->where(function ($q) use ($directProductIds, $affectedCategoryIds) {
            //     $q->whereIn('id', $directProductIds)
            //       ->orWhereIn('category_id', $affectedCategoryIds);
            // })
            ->with(['primaryImage', 'brand', 'category']);

        if ($hasFilters) {
            $query->where(function ($q) use ($directProductIds, $affectedCategoryIds) {
                $q->whereIn('id', $directProductIds);
                if (! empty($affectedCategoryIds)) {
                    $q->orWhereIn('category_id', $affectedCategoryIds);
                }
            });
        }

        $products = $query->with('promotions')->get();

        $shopProducts = $products->map(function (Products $product): array {
            $specifications = $product->specifications ?? [];
            $specsByLabel = collect($specifications)
                ->mapWithKeys(fn (array $spec) => [$spec['label'] ?? '' => $spec['value'] ?? ''])
                ->all();

            $effectivePrice = (float) $product->effective_price;
            $basePrice = (float) $product->price;

            return [
                'id'           => (string) $product->id,
                'slug'         => $product->slug,
                'sku'          => $product->sku,
                'name'         => $product->name,
                'brand'        => $product->brand?->name ?? 'Unknown',
                'category'     => $product->category?->name ?? 'Other',
                'categoryPath' => [],
                'image'        => $product->primaryImage->first()?->url,
                'price'        => $effectivePrice,
                'oldPrice'     => $effectivePrice < $basePrice ? $basePrice : null,
                'currency'     => 'KES',
                'specs'        => $specifications,
                'rating'       => null,
                'reviewCount'  => null,
                'inStock'      => $product->is_in_stock,
                'stockCount'   => $product->stock_quantity,
                'bestSeller'   => (bool) $product->is_best_seller,
                'attributes'   => array_filter([
                    'processor' => trim($specsByLabel['Processor'] ?? ''),
                    'ram'       => preg_replace('/\s*RAM$/i', '', trim($specsByLabel['Memory'] ?? '')),
                    'storage'   => trim($specsByLabel['Storage'] ?? ''),
                    'gpu'       => trim($specsByLabel['Graphics'] ?? ''),
                    'os'         => trim($specsByLabel['OS'] ?? ''),
                ], fn ($value) => $value !== ''),
                'addedAt'      => ($product->published_at ?? $product->created_at)->toIso8601String(),
                'sold'         => $product->is_best_seller ? 100 : 0,
                'badge'        => $product->badge,
            ];
        })->values()->all();

        return Inertia::render('storefront/categories/deals', [
            'category' => [
                'id'         => $category->id,
                'name'       => $category->name,
                'slug'       => $category->slug,
                'breadcrumb' => $category->breadcrumb,
            ],
            'promotion' => [
                'id'           => $promotion->id,
                'name'         => $promotion->name,
                'slug'         => $promotion->slug,
                'kind'         => $promotion->kind,
                'tag'          => $promotion->resolved_hero_tag,
                'title'        => $promotion->resolved_hero_title,
                'subtitle'     => $promotion->resolved_hero_subtitle,
                'ctaLabel'     => $promotion->resolved_hero_cta_label,
                'heroImage'    => $promotion->hero_image_url,
                'heroImageAlt' => $promotion->hero_image_alt,
            ],
            'products'       => $shopProducts,
            'initialSearch'  => $request->getQueryString() ?? '',
            'shopBasePath'   => $request->getPathInfo(),
        ]);
            
    }
}