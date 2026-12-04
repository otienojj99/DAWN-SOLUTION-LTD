<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('admins see the admin dashboard instead of the team dashboard', function () {
    $admin = User::factory()->create();
    $admin->is_admin = true;
    $admin->save();

    $response = $this
        ->actingAs($admin)
        ->get(route('admin.dashboard'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/dashboard'),
    );
});
