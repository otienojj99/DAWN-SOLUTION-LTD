<?php

use Inertia\Testing\AssertableInertia as Assert;

it('renders the checkout page', function () {
    $this->get('/checkout')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('store/checkout'),
        );
});
