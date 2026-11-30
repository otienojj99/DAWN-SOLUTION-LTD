<?php

use App\Models\Category;
use App\Models\Products;

it('adds a visible product to the session cart and returns its details', function () {
    $category = Category::create([
        'name' => 'Cart test category',
        'slug' => 'cart-test-category',
        'path' => 'cart-test-category',
        'level' => 1,
    ]);

    $product = Products::create([
        'name' => 'Cart test product',
        'slug' => 'cart-test-product',
        'sku' => 'CART-TEST-PRODUCT',
        'category_id' => $category->id,
        'price' => 100,
        'stock_quantity' => 5,
        'published_at' => now(),
    ]);

    $response = $this->postJson('/cart/items', [
        'product_id' => $product->id,
        'quantity' => 2,
    ]);

    $response
        ->assertOk()
        ->assertJsonPath('data.itemCount', 2)
        ->assertJsonPath('data.lines.0.productId', (string) $product->id)
        ->assertJsonPath('data.lines.0.name', $product->name);

    $this->assertDatabaseHas('cart_items', [
        'product_id' => $product->id,
        'quantity' => 2,
    ]);
});
