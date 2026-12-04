<?php

namespace App\Http\Controllers\Api\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Promotions;
use App\Models\Category;
use App\Models\Products;
use App\Models\Brands;
use App\Models\UseCase;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $promoOffers = Promotions::query()
            ->onHomepage()
            ->with('homepageCategory:id,name,slug')
            ->get()
            ->map(fn (Promotions $promotion): array => [
                'id'       => (string) $promotion->id,
                'size'     => $promotion->homepage_size === 'featured' ? 'featured' : 'standard',
                'tag'      => $promotion->resolved_hero_tag,
                'tagStyle' => in_array($promotion->display_badge_color, ['red', 'orange', 'amber'], true)
                    ? 'accent'
                    : 'glass',
                'title'    => $promotion->resolved_hero_title ?? $promotion->name,
                'subtitle' => $promotion->resolved_hero_subtitle,
                'ctaLabel' => $promotion->resolved_hero_cta_label,
                'href'     => $promotion->homepage_href,
                'image'    => $promotion->hero_image_url,
                'imageAlt' => $promotion->hero_image_alt,
            ])
            ->values();


        // 
        $shopCategories = Category::query()
        ->active()
        ->parents()
        ->ordered()
        ->get(['id', 'name', 'slug', 'image_path', 'image_alt'])
        ->map(function (Category $cat) {
            $subtreeIds = $cat->descendants()->pluck('id')->push($cat->id);

            return [
                'id'           => (string) $cat->id,
                'label'        => $cat->name,
                'href'         => '/shop/' . $cat->slug,
                'image'        => $cat->image_url,
                'imageAlt'     => $cat->image_alt,
                'productCount' => Products::visible()
                    ->whereIn('category_id', $subtreeIds)
                    ->count(),
                'badge'        => null,
            ];
        })
        ->values()
        ->all();

        $bestSellers = Products::query()
            ->visible()
            ->bestSellers()
            ->with(['brand:id,name', 'category:id,name', 'primaryImage'])
            ->orderByDesc('is_featured')   // featured ones bubble up
            ->orderByDesc('updated_at')
            ->limit(12)
            ->get()
            ->map(fn (Products $p) => $this->toCardProduct($p))
            ->values()
            ->all();

        $brands = Brands::query()
        ->active()
        ->orderBy('sort_order')
        ->orderBy('name')
        ->get(['id', 'name', 'slug', 'logo_path'])
        ->map(fn (Brands $b) => [
            'id'    => (string) $b->id,
            'name'  => $b->name,
            'logo'  => $b->logo_url,
           'href'  => '/brands/' . $b->slug,  
        ])
        ->values()
        ->all();

    $useCases = UseCase::query()
        ->active()
        ->ordered()
        ->withCount('products')
        ->get(['id', 'name', 'slug', 'description', 'icon', 'color', 'image_path', 'image_alt', 'cta_label'])
        ->map(fn (UseCase $u) => [
            'id'             => $u->id,
            'title'          => $u->name,
            'description'    => $u->description,
            'ctaLabel'       => $u->cta_label ?? 'Shop Now',
            'href'           => '/shop/shop-by/' . $u->slug,
            'image'          => $u->image_url,
            'imageAlt'       => $u->image_alt,
            'icon'           => $u->icon,           // string key, resolved on frontend
            'color'          => $u->color,
            'itemCount'      => (int) $u->products_count,
        ])
    ->values()
    ->all();

    $clearancePromo = Promotions::query()
    ->live()
    ->ofKind('clearance')
    ->orderByDesc('ends_at')
    ->first();

$deals = [];
$dealsCampaign = null;

if ($clearancePromo) {
    $deals = Products::query()
        ->visible()
        ->onClearance()
        ->with(['brand:id,name', 'primaryImage'])
        ->get()
        ->map(function (Products $p) {
            // For clearance products compare_at_price is often null.
            // Fall back to base price so priceOld is always meaningful.
            $priceNow = (float) $p->effective_price;
            $priceOld = (float) ($p->compare_at_price ?? $p->price);

            $discountPercent = $priceOld > $priceNow
                ? (int) round((($priceOld - $priceNow) / $priceOld) * 100)
                : 0;

            return [
                'id'              => (string) $p->id,
                'slug'            => $p->slug,
                'brand'           => $p->brand?->name ?? 'Unknown',
                'name'            => $p->name,
                'image'           => $p->primaryImage->first()?->url,
                'priceNow'        => $priceNow,
                'priceOld'        => $priceOld,
                'discountPercent' => $discountPercent,
                'claimedPercent'  => $p->claimed_percent,
                'quantityLeft'    => (int) $p->stock_quantity,
            ];
        })
        ->sortByDesc('discountPercent')   // sort in PHP since effective_price isn't a DB column
        ->take(8)                          // up to 8, not 4
        ->values()
        ->all();

    if (! empty($deals)) {
        $dealsCampaign = [
            'badge'       => $clearancePromo->badge_label ?? 'Clearance Sale',
            'title'       => 'Clearance Deals — While Stock Lasts',
            'description' => "Prices this low won't be around long. Grab them before the timer runs out.",
            'endsAt'      => $clearancePromo->ends_at?->toIso8601String()
                ?? now()->addDays(7)->toIso8601String(),
            'ctaLabel'    => 'View All Clearance Deals',
            'ctaHref'     => '/shop?promotion=clearance',
        ];
    }
}

    // $deals = $clearancePromo
    // ? Products::query()
    //      ->visible()
    //      ->onClearance()
    //      ->with(['brand:id,name', 'primaryImage'])
    //      ->orderByRaw('(compare_at_price - price) / compare_at_price DESC')
    //      ->limit(4)
    //      ->get()

    //      ->map(fn (Products $p) => [
    //          'id'              => (string) $p->id,
    //         'brand'           => $p->brand?->name ?? 'Unknown',
    //         'name'            => $p->name,
    //         'image'           => $p->primaryImage->first()?->url,
    //         'discountPercent' => $p->discount_percent ?? 0,
    //         'priceNow'        => (float) $p->effective_price,
    //         'priceOld'        => $p->compare_at_price !== null ? (float) $p->compare_at_price : 0,
    //         'claimedPercent'  => $p->claimed_percent,
    //         'quantityLeft'    => (int) $p->stock_quantity,
    //      ]) 

    //     ->values()
    //     ->all() :  [];

    //     $dealsMeta = [
    //         'badgeText'               => $clearancePromo?->badge_label ?? 'Limited Time',
    //         'title'                   => 'Clearance Deals — While Stock Lasts',
    //         'subtitle'                => "Prices this low won't be around long. Grab them before the timer runs out.",
    //         'countdownDurationSeconds' => $clearancePromo?->ends_at
    //             ? max(0, now()->diffInSeconds($clearancePromo->ends_at, false))
    //             : 0,
    //         'viewAllHref'             => '/shop/products/clearance',
    //     ];

        $heroProducts = Products::query()
            ->visible()
            ->where(function ($q) {
                $q->whereHas('promotions', fn ($p) => $p->live())
                ->orWhere('type', 'bundle')
                ->orWhere('is_featured', true)
                ->orWhere('is_best_seller', true);
            })
            ->with(['primaryImage', 'brand:id,name', 'category:id,name', 'promotions'])
            ->orderByRaw('is_featured DESC, is_best_seller DESC, created_at DESC')
            ->limit(6)
            ->get()
            ->map(fn (Products $p) => $this->mapHeroProduct($p))
            ->values()
            ->all();

        return Inertia::render('storefront/home', [
            'shopCategories' => $shopCategories,
            'promoOffers' => $promoOffers,
            'bestSellers' => $bestSellers,
            'brands' => $brands,
            'useCases' => $useCases,
            'deals'     => $deals,
            'dealsCampaign'  => $dealsCampaign,
            'heroProducts' => $heroProducts,
        ]);
    }



    private function toCardProduct(Products $p): array
    {
        $image = $p->primaryImage->first()?->url
            ?? $p->images->first()?->url
            ?? null;

        // Show the effective (post-discount) price as the current price,
    // and compare_at_price as the strikethrough "was" price.
        $currentPrice = (float) ($p->effective_price ?? $p->price);
        $oldPrice = $p->compare_at_price !== null
            ? (float) $p->compare_at_price
            : null;

        return [
            'id'          => (string) $p->id,
            'slug'        => $p->slug,
            'name'        => $p->name,
            'brand'       => $p->brand?->name ?? 'Unknown',
            'category'    => $p->category?->name ?? 'Uncategorized',
            'image'       => $image,
            'price'       => $currentPrice,
            'oldPrice'    => $oldPrice,
            'currency'    => 'KES',
            'inStock'     => $p->is_in_stock,
            'stockCount'  => $p->stock_quantity,
            'bestSeller'  => true,
            'badge'       => $p->badge,       // { label, color } or null
            'specs'       => [],              // hook this to attributes later if you want
            'rating'      => null,            // no reviews table yet — null = hide row
            'reviewCount' => null,
        ];
    }

    protected function mapHeroProduct(Products $p): array
    {
        // $p->active_promotion uses the already-loaded `promotions` relation
        $promo         = $p->active_promotion;
        $promoKind     = $promo?->kind;
        $promoLabel    = $promo?->display_badge_label;
        $discountPct   = $p->discount_percent;
        $isBundle      = $p->type === 'bundle';

        // Derive the eyebrow tag for the slide
        $eyebrow = match (true) {
            $isBundle                       => 'Bundle Deal',
            $promoKind === 'flash_sale'     => 'Flash Sale',
            $promoKind === 'clearance'      => 'Clearance Sale',
            $promoKind === 'seasonal'       => 'Seasonal Sale',
            $promoKind === 'discount'       => 'On Sale',
            (bool) $p->is_best_seller       => 'Best Seller',
            default                         => 'Featured',
        };

        return [
            'id'              => (string) $p->id,
            'slug'            => $p->slug,
            'name'            => $p->name,
            'brand'           => $p->brand?->name ?? 'Unknown',
            'category'        => $p->category?->name ?? '',
            'image'           => $p->primaryImage->first()?->url,
            'price'           => (float) $p->effective_price,
            'oldPrice'        => $p->compare_at_price !== null ? (float) $p->compare_at_price : null,
            'currency'        => 'KES',
            'inStock'         => $p->is_in_stock,
            'stockCount'      => (int) $p->stock_quantity,
            'bestSeller'      => (bool) $p->is_best_seller,
            'badge'           => $p->badge,
            'discountPercent' => $discountPct,
            'promotionKind'   => $promoKind,
            'promotionLabel'  => $promoLabel,
            'isBundle'        => $isBundle,
            'eyebrow'         => $eyebrow,
        ];
    }
}