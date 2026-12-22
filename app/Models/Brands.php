<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;


class Brands extends Model
{
    protected $fillable = [
        'name', 'slug', 'logo_path', 'website',
        'description', 'sort_order', 'is_active','tagline','country', 'is_featured', 'banner_image_path'
    ];

    protected $casts = [
        'is_active'  => 'boolean',
        'sort_order' => 'integer',
        'is_featured' => 'boolean',
        'banner_image_path' => 'string',
        
    ];

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->where('is_active', true);
    }

    public function scopeOrdered(Builder $q): Builder
    {
        return $q->orderBy('sort_order')->orderBy('name');
    }

    public function canBeDeleted(): bool
    {
        return ! $this->products()->exists();
    }
}
