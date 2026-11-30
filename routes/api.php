<?php
use App\Http\Controllers\Api\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Api\Storefront\CategoryController as StorefrontCategoryController;
use App\Http\Controllers\Api\Storefront\CollectionController;
use App\Http\Controllers\Api\Storefront\CollectionRegistry;
use App\Http\Controllers\Api\Storefront\ProductController as StorefrontProductController;
use App\Http\Controllers\Api\Storefront\UseCaseController as StorefrontUseCaseController;
use App\Http\Controllers\Api\Storefront\CategoryDealsController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Admin\BrandController as AdminBrandController;
use App\Http\Controllers\Api\Storefront\BrandController as StorefrontBrandController;
use App\Http\Controllers\Api\Storefront\NewsletterController;
use App\Http\Controllers\Api\Storefront\QuoteController;
use App\Http\Controllers\Api\Admin\ReviewController as AdminReviewController;






/*
|--------------------------------------------------------------------------
| ADMIN — dashboard operations
|--------------------------------------------------------------------------
*/
// Route::prefix('admin')
//     ->middleware(['auth:sanctum'])
//     ->group(function () {
//         Route::get('categories/tree', [AdminCategoryController::class, 'tree']);
//         Route::patch('categories/reorder', [AdminCategoryController::class, 'reorder']);
//         Route::patch('categories/{category}/toggle-active', [AdminCategoryController::class, 'toggleActive']);
//         Route::patch('categories/{category}/move', [AdminCategoryController::class, 'move']);
//         Route::apiResource('categories', AdminCategoryController::class);
//     });

Route::middleware(['auth', 'verified'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        // ...existing admin routes

        Route::resource('brands', AdminBrandController::class);
    });


Route::post('newsletter/subscribe', [NewsletterController::class, 'store'])
    ->name('newsletter.subscribe');

    Route::post('quote-requests', [QuoteController::class, 'store'])
    ->name('quotes.store');
Route::prefix('admin')
    ->middleware(['auth:sanctum'])
    ->group(function () {

        // Categories (from earlier)

        Route::get('categories/tree', [AdminCategoryController::class, 'tree']);
        Route::patch('categories/reorder', [AdminCategoryController::class, 'reorder']);
        Route::patch('categories/{category}/toggle-active', [AdminCategoryController::class, 'toggleActive']);
        Route::patch('categories/{category}/move', [AdminCategoryController::class, 'move']);
        Route::apiResource('categories', AdminCategoryController::class);

        // Products — static routes first
        Route::patch('products/{product}/toggle-active', [AdminProductController::class, 'toggleActive']);
        Route::patch('products/{product}/toggle-featured', [AdminProductController::class, 'toggleFeatured']);
        Route::patch('products/{product}/publish', [AdminProductController::class, 'publish']);
        Route::patch('products/{product}/unpublish', [AdminProductController::class, 'unpublish']);
        Route::post('products/{product}/duplicate', [AdminProductController::class, 'duplicate']);
        Route::patch('products/{product}/primary-image', [AdminProductController::class, 'setPrimaryImage']);
        Route::patch('products/{product}/bundle', [AdminProductController::class, 'syncBundle']);
        Route::patch('products/{product}/stock', [AdminProductController::class, 'adjustStock']);

        Route::apiResource('products', AdminProductController::class);
            });

            Route::prefix('reviews')->group(function () {
            Route::get('/', [AdminReviewController::class, 'index']);
            Route::patch('{review}/approve', [AdminReviewController::class, 'approve']);
            Route::patch('{review}/hide', [AdminReviewController::class, 'hide']);
            Route::patch('{review}/reply', [AdminReviewController::class, 'reply']);
            Route::patch('{review}/verify', [AdminReviewController::class, 'verify']);
            Route::delete('{review}', [AdminReviewController::class, 'destroy']);
        });



Route::prefix('storefront')->group(function () {
    Route::get('categories/{categorySlug}/deals/{promotionSlug}', CategoryDealsController::class)
    ->name('categories.deals');
    Route::get('categories', [StorefrontCategoryController::class, 'index']);
    Route::get('categories/tree', [StorefrontCategoryController::class, 'tree']);
    Route::get('categories/{category}', [StorefrontCategoryController::class, 'show']);

    // Products — static routes first
    Route::get('products/discounts', [StorefrontProductController::class, 'onDiscount']);
    Route::get('products/clearance', [StorefrontProductController::class, 'onClearance']);
    Route::get('products/best-deals', [StorefrontProductController::class, 'bestDeals']);
    Route::get('products/new-arrivals', [StorefrontProductController::class, 'newArrivals']);

    Route::get('products', [StorefrontProductController::class, 'index']);
    Route::get('products/{product:slug}', [StorefrontProductController::class, 'showApi']);
    

    // Use Cases
    Route::get('shop-by/{slug}', [StorefrontUseCaseController::class, 'show'])
           ->name('use-cases.show');
    
    Route::get('deals/{slug}', CollectionController::class)
    ->whereIn('slug', CollectionRegistry::slugs())
    ->name('deals.show');

    Route::get('new-arrivals', CollectionController::class)
    ->defaults('slug', 'new-arrivals')
    ->name('new-arrivals');


    // Route::get('brands/{slug}', [StorefrontBrandController::class, 'show'])
    // ->name('brands.show');
    Route::get('brands/{slug}', function (string $slug) {
      return redirect("/shop?brand={$slug}", 301);
    })->name('brands.show');


});

