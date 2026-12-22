<?php

use App\Models\Category;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('product creation page receives categories and brands', function () {
    $admin = User::factory()->create();
    $admin->is_admin = true;
    $admin->save();

    $parent = Category::create([
        'name' => 'Parent category',
        'slug' => 'parent-category',
    ]);

    Category::create([
        'name' => 'Child category',
        'slug' => 'child-category',
        'parent_id' => $parent->id,
    ]);

    $this
        ->actingAs($admin)
        ->get(route('admin.products.create'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/ProductCreate')
            ->where('categories.0.name', 'Parent category')
            ->where('categories.0.children.0.name', 'Child category')
            ->has('brands')
            ->where('action', route('admin.products.store')),
        );
});
