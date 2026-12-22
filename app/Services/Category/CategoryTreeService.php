<?php

namespace App\Services\Category;

use App\Models\Category;
use Illuminate\Database\Eloquent\Collection;

class CategoryTreeService
{
    public function build(bool $activeOnly = true): Collection
    {
        return Category::tree(parentId: null, activeOnly: $activeOnly);
    }

    public function options(?Collection $categories = null): array
    {
        return ($categories ?? $this->build(activeOnly: false))
            ->map(function (Category $category): array {
                $children = $category->children;

                return [
                    'id'           => $category->id,
                    'name'         => $category->name,
                    'slug'         => $category->slug,
                    'path'         => $category->path,
                    'level'        => $category->level,
                    'has_children' => $children->isNotEmpty(),
                    'is_leaf'      => $children->isEmpty(),
                    'children'     => $this->options($children),
                ];
            })
            ->all();
    }
}