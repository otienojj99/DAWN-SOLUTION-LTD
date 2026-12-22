<?php

use App\Http\Controllers\Api\Admin\BrandController as AdminBrandController;
use App\Http\Controllers\Api\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Api\Storefront\BrandController as StorefrontBrandController;
use App\Http\Controllers\Api\Storefront\CategoryController as StorefrontCategoryController;
use App\Http\Controllers\Api\Storefront\CategoryDealsController;
use App\Http\Controllers\Api\Storefront\CollectionController;
use App\Http\Controllers\Api\Storefront\CollectionRegistry;
use App\Http\Controllers\Api\Storefront\HomeController;
use App\Http\Controllers\Api\Storefront\ProductController as StorefrontProductController;
use App\Http\Controllers\Api\Storefront\UseCaseController as StorefrontUseCaseController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Middleware\EnsureTeamMembership;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Storefront\NewsletterController;
use App\Http\Controllers\Api\Storefront\QuoteController;
use App\Http\Controllers\Api\Storefront\ShopController;
use App\Http\Controllers\Api\Storefront\ReviewController as StorefrontReviewController;
use App\Http\Controllers\Api\Storefront\CartController;
use App\Http\Controllers\Admin\AdminLoginController;
use App\Http\Controllers\Api\Storefront\WishlistController;
use Inertia\Inertia; 

// Home
Route::get('/', HomeController::class)->name('home');

// Admin (Inertia pages — auth + verified)
// Route::middleware(['auth', 'verified'])
//     ->prefix('admin')
//     ->name('admin.')
//     ->group(function () {
//         Route::resource('brands', AdminBrandController::class);
//         // More admin web routes here as they're built
//     });

Route::prefix(config('admin.path'))->name('admin.')->group(function () {

    // Login form — the ONLY place admin login is exposed
    Route::middleware('guest')->group(function () {
        Route::get('login', [AdminLoginController::class, 'show'])->name('login');
        Route::post('login', [AdminLoginController::class, 'store'])->name('login.store');
    });

    // Logout — works even if session is expired
    Route::post('logout', [AdminLoginController::class, 'destroy'])->name('logout');

    // Protected panel
    Route::middleware(['auth', 'admin'])->group(function () {
        Route::get('', [AdminDashboardController::class, 'index'])->name('home');
        Route::get('dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');
        Route::get('products', fn () => Inertia::render('admin/products/index'))->name('products.index');
        Route::get('products/create', [AdminProductController::class, 'create'])->name('products.create');
        Route::post('products', [AdminProductController::class, 'store'])->name('products.store');
        Route::get('products/search', [AdminProductController::class, 'search'])->name('products.search');
        Route::get('categories', fn () => Inertia::render('admin/categories/index'))->name('categories.index');
        Route::get('categories/create', [AdminCategoryController::class, 'create'])->name('categories.create');
        Route::post('categories', [AdminCategoryController::class, 'store'])->name('categories.store');
        Route::get('categories/{category:id}/edit', [AdminCategoryController::class, 'edit'])->name('categories.edit');
        Route::put('categories/{category:id}', [AdminCategoryController::class, 'update'])->name('categories.update');

        Route::get('brands', fn () => Inertia::render('admin/brands/index'))->name('brands.index');
        Route::get('brands/create', fn () => Inertia::render('admin/products/BrandCreate'))->name('brands.create');
    });
});

Route::get('cart', fn () => Inertia::render('storefront/cart'))->name('cart.page');
Route::get('checkout', fn () => Inertia::render('store/checkout'))->name('checkout.page');

// Route::prefix('cart')->name('cart.')->group(function () {
//     Route::get('/', [CartController::class, 'show'])->name('show');
//     Route::post('items', [CartController::class, 'add'])->name('items.add');
//     Route::patch('items/{itemId}', [CartController::class, 'updateItem'])->name('items.update');
//     Route::delete('items/{itemId}', [CartController::class, 'removeItem'])->name('items.remove');
//     Route::delete('/', [CartController::class, 'clear'])->name('clear');
// });

Route::prefix('cart')->name('cart.')->group(function () {
    Route::post('items', [CartController::class, 'add'])->name('items.add');
    Route::patch('items/{itemId}', [CartController::class, 'updateItem'])->name('items.update');
    Route::delete('items/{itemId}', [CartController::class, 'removeItem'])->name('items.remove');
    Route::delete('/', [CartController::class, 'clear'])->name('clear');
});

Route::prefix('wishlist')->name('wishlist.')->group(function () {
    Route::get('/', [WishlistController::class, 'index'])->name('index');
    Route::post('toggle', [WishlistController::class, 'toggle'])->name('toggle');
    Route::delete('items/{productId}', [WishlistController::class, 'remove'])->name('remove');
    Route::delete('/', [WishlistController::class, 'clear'])->name('clear');
});

Route::get('brands/{slug}/{path?}', [StorefrontBrandController::class, 'show'])
    ->where('path', '.*')
    ->name('brands.show');

Route::post('newsletter/subscribe', [NewsletterController::class, 'store'])
    ->name('newsletter.subscribe');

    Route::post('quote-requests', [QuoteController::class, 'store'])
    ->name('quotes.store');
    Route::post('reviews', [StorefrontReviewController::class, 'store'])
        ->name('reviews.store');
// Storefront (Inertia pages — public)
    Route::prefix('shop')->name('shop.')->group(function () {

    // 1. Shop index (must be first — most specific)
    Route::get('/', [ShopController::class, 'index'])->name('index');

    // 2. All SPECIFIC routes BEFORE the catch-all
    Route::get('categories/{slug}', function (string $slug) {
    return redirect("/shop/{$slug}", 301);
    })->name('categories.redirect');
    Route::get('categories', [StorefrontCategoryController::class, 'index'])->name('categories.index');
    Route::get('categories/tree', [StorefrontCategoryController::class, 'tree'])->name('categories.tree');
    Route::get('categories/{categorySlug}/deals/{promotionSlug}', CategoryDealsController::class)->name('categories.deals');
    Route::get('categories/{category}', [StorefrontCategoryController::class, 'show'])->name('categories.show');

    Route::get('products', [StorefrontProductController::class, 'index'])->name('products.index');
    Route::get('products/discounts', [StorefrontProductController::class, 'onDiscount'])->name('products.discounts');
    Route::get('products/clearance', [StorefrontProductController::class, 'onClearance'])->name('products.clearance');
    Route::get('products/best-deals', [StorefrontProductController::class, 'bestDeals'])->name('products.best-deals');
    Route::get('products/new-arrivals', [StorefrontProductController::class, 'newArrivals'])->name('products.new-arrivals');
    Route::get('products/search', [StorefrontProductController::class, 'search'])->name('products.search');
    Route::get('products/{product:slug}', [StorefrontProductController::class, 'show'])->name('products.show');

    Route::get('shop-by/{slug}/{path?}', [StorefrontUseCaseController::class, 'show'])
    ->where('path', '.*')
    ->name('use-cases.show');

    Route::get('deals/{slug}', CollectionController::class)
        ->whereIn('slug', CollectionRegistry::slugs())
        ->name('deals.show');
    Route::get('new-arrivals', CollectionController::class)
        ->defaults('slug', 'new-arrivals')
        ->name('new-arrivals');
//  Route::get('brands/{slug}', [StorefrontBrandController::class, 'show'])->name('brands.show');
   
    Route::get('brands/{slug}', function (string $slug) {
      return redirect("/shop?brand={$slug}", 301);
    })->name('brands.show');

    // 3. Catch-all LAST — anything not matched above goes to the shop drill-down
    Route::get('{path?}', [ShopController::class, 'browse'])
        ->where('path', '.*')
        ->name('browse');
});

// Dashboard
Route::prefix('{current_team}')
    ->middleware(['auth', 'verified', EnsureTeamMembership::class])
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
    });

// Invitations
Route::middleware(['auth'])->group(function () {
    Route::post('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
    Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'decline'])->name('invitations.decline');
});

require __DIR__.'/settings.php';