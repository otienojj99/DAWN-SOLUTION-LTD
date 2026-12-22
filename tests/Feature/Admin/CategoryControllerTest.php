<?php

use App\Models\User;
use App\Models\Category;
use Inertia\Testing\AssertableInertia as Assert;

test('admins can open the category creation page', function () {
    $admin = User::factory()->create();
    $admin->is_admin = true;
    $admin->save();

    $response = $this
        ->actingAs($admin)
        ->get(route('admin.categories.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/products/CategoryCreate')
        ->has('categories'),
    );
});

test('category creation page passes nested categories for parent selection', function () {
    $admin = User::factory()->create();
    $admin->is_admin = true;
    $admin->save();

    $levelOne = Category::create([
        'name' => 'Parent category',
        'slug' => 'parent-category',
    ]);

    $levelTwo = Category::create([
        'name' => 'Child category',
        'slug' => 'child-category',
        'parent_id' => $levelOne->id,
    ]);

    Category::create([
        'name' => 'Grandchild category',
        'slug' => 'grandchild-category',
        'parent_id' => $levelTwo->id,
    ]);

    $this
        ->actingAs($admin)
        ->get(route('admin.categories.create'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('categories.0.name', 'Parent category')
            ->where('categories.0.children.0.name', 'Child category')
            ->where('categories.0.children.0.children.0.name', 'Grandchild category'),
        );
});
