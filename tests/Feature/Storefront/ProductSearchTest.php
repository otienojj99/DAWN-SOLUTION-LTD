<?php

use App\Models\Brands;
use App\Models\Category;
use App\Models\Products;

it('returns visible products matching their brand or sku', function () {
    $category = Category::create([
        'name' => 'Search category',
        'slug' => 'search-category',
        'path' => 'search-category',
        'level' => 1,
    ]);

    $dell = Brands::create([
        'name' => 'Dell',
        'slug' => 'dell',
    ]);

    $product = Products::create([
        'name' => 'Latitude 7440',
        'slug' => 'latitude-7440-search-test',
        'sku' => 'LAT-7440-SEARCH',
        'brand_id' => $dell->id,
        'category_id' => $category->id,
        'price' => 100,
        'published_at' => now(),
    ]);

    Products::create([
        'name' => 'Unpublished Latitude',
        'slug' => 'unpublished-latitude-search-test',
        'sku' => 'LAT-UNPUBLISHED',
        'brand_id' => $dell->id,
        'category_id' => $category->id,
        'price' => 100,
    ]);

    $this->getJson(route('shop.products.search', ['q' => 'Dell']))
        ->assertOk()
        ->assertJsonPath('meta.total', 1)
        ->assertJsonPath('data.0.id', (string) $product->id)
        ->assertJsonPath('data.0.brand', 'Dell');

    $this->getJson(route('shop.products.search', ['q' => 'LAT-7440-SEARCH']))
        ->assertOk()
        ->assertJsonPath('meta.total', 1)
        ->assertJsonPath('data.0.id', (string) $product->id);
});

it('returns no suggestions for search terms shorter than two characters', function () {
    $this->getJson(route('shop.products.search', ['q' => 'D']))
        ->assertOk()
        ->assertExactJson(['data' => [], 'meta' => ['total' => 0]]);
});
