<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WishlistItem extends Model
{
    protected $fillable = ['owner_key', 'product_id'];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Products::class);
    }

    public function scopeForOwner(Builder $q, string $ownerKey): Builder
    {
        return $q->where('owner_key', $ownerKey);
    }
}