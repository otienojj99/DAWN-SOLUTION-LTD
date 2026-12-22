<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Category\ReorderCategoryRequest;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Services\Category\CategoryService;
use App\Services\Category\CategoryTreeService;
use App\Services\Category\Filters\CategoryFilters;
use App\Rules\ValidCategoryParent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends AdminApiController
{
    public function __construct(
        protected CategoryService $service,
        protected CategoryTreeService $treeService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $paginated = $this->service->paginate(
            CategoryFilters::fromRequest($request),
            (int) $request->input('per_page', 15)
        );

        return $this->respondPaginated(
            $paginated,
            'Categories fetched successfully',
            fn (Category $c) => (new CategoryResource($c))->resolve()
        );
    }

    public function tree(): JsonResponse
    {
        return $this->respondSuccess(
            CategoryResource::collection($this->treeService->build(activeOnly: false)),
            'Category tree fetched successfully'
        );
    }

    public function show(Category $category): JsonResponse
    {
        return $this->respondSuccess(
            new CategoryResource($this->service->find($category, ['parent', 'children'])),
            'Category fetched successfully'
        );
    }

    public function create(): Response
    {
        return Inertia::render('admin/products/CategoryCreate', [
            'categories' => $this->treeService->options(),
        ]);
    }

    


    public function store(StoreCategoryRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data = $this->attachImagePaths($data, $request);


        // $category = $this->service->create($request->validated());
        $category = $this->service->create($data);

        $message = "Category '{$category->name}' created.";

        // return $this->respondCreated(
        //     new CategoryResource($category),
        //     'Category created successfully'
        // );

        return $request->input('redirect_to') === 'create'
            ? redirect()->route('admin.categories.create')->with('success', $message)
            : redirect()->route('admin.categories.index')->with('success', $message);
    }

     public function edit(Category $category): Response
    {
        $category->load('parent');

        return Inertia::render('admin/products/CategoryCreate', [
            'categories' => $this->treeService->options(),
            'category'   => [
                'numericId'         => $category->id,
                'path'              => $category->path,
                'name'              => $category->name,
                'slug'              => $category->slug,
                'parent_id'         => $category->parent?->path,          // path for the select's value
                'description'       => (string) ($category->description ?? ''),
                'image_url'         => $category->image_url,               // absolute URL or null
                'image_alt'         => (string) ($category->image_alt ?? ''),
                'banner_image_url'  => $category->banner_image_url,        // absolute URL or null
                'sort_order'        => (string) $category->sort_order,
                'is_active'         => (bool) $category->is_active,
                'show_in_nav'       => (bool) $category->show_in_nav,
                'is_featured'       => (bool) $category->is_featured,
                'level'             => (int) $category->level,
                'subtreeLevels'     => $this->subtreeLevels($category),
            ],
        ]);

    }

    public function update(UpdateCategoryRequest $request, Category $category): RedirectResponse
    {
        $data = $request->validated();
        $data = $this->attachImagePaths($data, $request, existing: $category);

        $category = $this->service->update($category, $data);
        

        $message = "Category '{$category->name}' updated.";
        return $request->input('redirect_to') === 'create'
            ? redirect()->route('admin.categories.create')->with('success', $message)
            : redirect()->route('admin.categories.index')->with('success', $message);
    }

     /**
     * Moves an uploaded `image` / `banner_image` onto the `image_path` / `banner_image_path` columns,
     * deletes the old file on replace, and honours `remove_image` / `remove_banner` (sent by edit mode).
     */
    protected function attachImagePaths(array $data, Request $request, ?Category $existing = null): array
    {
        foreach ([
            'image'             => ['path' => 'image_path',           'dir' => 'categories',          'remove' => 'remove_image'],
            'banner_image'      => ['path' => 'banner_image_path',    'dir' => 'categories/banners',  'remove' => 'remove_banner'],
        ] as $uploadField => $cfg) {
            $upload = $request->file($uploadField);
            $remove = $request->boolean($cfg['remove']);

            if (! $upload && ! $remove) {
                unset($data[$uploadField]);
                continue;
            }

            // Delete previous file if we're replacing or removing
            if ($existing && $existing->{$cfg['path']}) {
                \Storage::disk('public')->delete($existing->{$cfg['path']});
            }

            $data[$cfg['path']] = $upload
                ? $upload->store($cfg['dir'], 'public')
                : null;

            unset($data[$uploadField]);
        }

        return $data;
    }

    /**
     * How many levels sit below this category (for parent-choice constraints on the form).
     */
    protected function subtreeLevels(Category $category): int
    {
        $max = $category->descendants()->max('level');
        return $max ? max(0, (int) $max - $category->level) : 0;
    }

    public function destroy(Category $category): JsonResponse
    {
        $name = $category->name;
        $this->service->delete($category);

        return $this->respondNoContent("Category '{$name}' deleted successfully");
    }

    public function toggleActive(Category $category): JsonResponse
    {
        $category = $this->service->toggleActive($category);

        return $this->respondUpdated(
            new CategoryResource($category),
            $category->is_active
                ? "Category '{$category->name}' activated"
                : "Category '{$category->name}' deactivated"
        );
    }

    public function move(Request $request, Category $category): JsonResponse
    {
        $validated = $request->validate([
            'parent_id' => ['nullable', 'integer', 'exists:categories,id', new ValidCategoryParent($category->id)],
        ]);

        $category = $this->service->move($category, $validated['parent_id'] ?? null);

        return $this->respondUpdated(
            new CategoryResource($category),
            'Category moved successfully'
        );
    }

    public function reorder(ReorderCategoryRequest $request): JsonResponse
    {
        $this->service->reorder($request->validated()['items']);

        return $this->respondSuccess(null, 'Categories reordered successfully');
    }
}