<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\AttributeValues;
use App\Models\Attributes;
use App\Models\Brands;
use App\Models\Products;
use App\Services\Category\CategoryTreeService;
use App\Services\Product\Filters\ProductFilters;
use App\Services\Product\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends AdminApiController
{
    public function __construct(protected ProductService $service,  protected CategoryTreeService $categoryTree,) {}

    /* ---------- LIST ---------- */

    public function index(Request $request): JsonResponse
    {
        $paginated = $this->service->paginate(
            ProductFilters::fromRequest($request),
            (int) $request->input('per_page', 20)
        );

        return $this->respondPaginated(
            $paginated,
            'Products fetched successfully',
            fn (Products $p) => (new ProductResource($p))->forAdmin()->resolve()
        );
    }

    public function create(): Response
    {
        return Inertia::render('admin/products/ProductCreate', [
            'categories' => $this->categoryTree->options(),
            'brands'     => Brands::query()->orderBy('name')->get(['id', 'name'])->map(fn ($b) => ['id' => (string) $b->id, 'name' => $b->name])->all(),
            'action'     => route('admin.products.store'),
        ]);
    }



    /* ---------- SHOW ---------- */

    public function show(Products $product): JsonResponse
    {
        $product->load([
            'brand', 'category',
            'images', 'variants.attributeValues.attribute',
            'attributeValues.attribute',
            'useCase', 'promotions',
            'bundleItems.component.primaryImage',
        ]);

        return $this->respondSuccess(
            (new ProductResource($product))->forAdmin(),
            'Product fetched successfully'
        );
    }

    /* ---------- STORE ---------- */

    // public function store(StoreProductRequest $request): JsonResponse
    // {
    //     $product = $this->service->create($request->validated());

    //     return $this->respondCreated(
    //         (new ProductResource($product))->forAdmin(),
    //         'Product created successfully'
    //     );
    // }

    public function store(StoreProductRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data = $this->prepareImages($data);
        $data = $this->prepareVariants($data);

        $product = $this->service->create($data);

        $message = "Product '{$product->name}' created.";
        return $request->input('redirect_to') === 'create'
            ? redirect()->route('admin.products.create')->with('success', $message)
            : redirect()->route('admin.products.index')->with('success', $message);
    }

    public function search(Request $request): JsonResponse
    {
        $q = trim((string) $request->input('q', ''));
        if (strlen($q) < 2) {
            return response()->json([]);
        }
        $products = Products::query()
            ->where(function ($query) use ($q) {
                $query->where('name', 'LIKE', "%{$q}%")
                      ->orWhere('sku', 'LIKE', "%{$q}%");
            })
            ->limit(20)
            ->get();
        return response()->json($products->map(fn ($p) => [
            'id'    => (string) $p->id,
            'name'  => $p->name,
            'sku'   => $p->sku,
            'price' => (float) $p->price,
            'type'  => $p->type,
        ])->all());
    }

    protected function prepareImages(array $data): array
    {
        if (empty($data['images'])) {
            return $data;
        }
        $out = [];
        foreach ($data['images'] as $i => $img) {
            $out[] = [
                'path'       => $img['file']->store('products', 'public'),
                'alt_text'   => $img['alt'] ?? null,
                'is_primary' => ! empty($img['is_primary']),
                'sort_order' => $img['sort_order'] ?? $i,
            ];
        }
        $data['images'] = $out;
        return $data;
    }

    protected function prepareVariants(array $data): array
    {
        if (empty($data['variants'])) {
            return $data;
        }
        $out = [];
        foreach ($data['variants'] as $i => $v) {
            $valueIds = $v['attribute_value_ids'] ?? [];
            if (empty($valueIds) && ! empty($v['attributes'])) {
                foreach ($v['attributes'] as $name => $value) {
                    $attr = Attributes::firstOrCreate(
                        ['slug' => Str::slug($name)],
                        [
                            'name'                 => $name,
                            'is_variant_attribute' => true,
                            'is_active'            => true,
                        ]
                    );
                    $val = AttributeValues::firstOrCreate(
                        ['attribute_id' => $attr->id, 'slug' => Str::slug((string) $value)],
                        [
                            'value'        => (string) $value,
                            'is_active'    => true,
                        ]
                    );
                    $valueIds[] = $val->id;
                }
            }
            $out[] = [
                'sku'                 => $v['sku'],
                'name'                => $v['name'],
                'price'               => $v['price'] ?? null,
                'stock_quantity'      => $v['stock_quantity'] ?? 0,
                'is_default'          => ! empty($v['is_default']),
                'is_active'           => true,
                'sort_order'          => $v['sort_order'] ?? $i,
                'attribute_value_ids' => $valueIds,
            ];
        }
        $data['variants'] = $out;
        return $data;
    }


    /* ---------- UPDATE ---------- */

    public function update(UpdateProductRequest $request, Products $product): JsonResponse
    {
        $product = $this->service->update($product, $request->validated());

        return $this->respondUpdated(
            (new ProductResource($product))->forAdmin(),
            'Product updated successfully'
        );
    }

    /* ---------- DELETE ---------- */

    public function destroy(Products $product): JsonResponse
    {
        $name = $product->name;
        $this->service->delete($product);

        return $this->respondNoContent("Product '{$name}' deleted successfully");
    }

    /* ---------- STATE TOGGLES ---------- */

    public function toggleActive(Products $product): JsonResponse
    {
        $product = $this->service->toggleActive($product);

        return $this->respondUpdated(
            (new ProductResource($product))->forAdmin(),
            $product->is_active
                ? "Product '{$product->name}' activated"
                : "Product '{$product->name}' deactivated"
        );
    }

    public function toggleFeatured(Products $product): JsonResponse
    {
        $product = $this->service->toggleFeatured($product);

        return $this->respondUpdated(
            (new ProductResource($product))->forAdmin(),
            $product->is_featured
                ? "Product '{$product->name}' marked as featured"
                : "Product '{$product->name}' unfeatured"
        );
    }

    public function publish(Products $product): JsonResponse
    {
        $product = $this->service->publish($product);

        return $this->respondUpdated(
            (new ProductResource($product))->forAdmin(),
            "Product '{$product->name}' published"
        );
    }

    public function unpublish(Products $product): JsonResponse
    {
        $product = $this->service->unpublish($product);

        return $this->respondUpdated(
            (new ProductResource($product))->forAdmin(),
            "Product '{$product->name}' unpublished"
        );
    }

    /* ---------- DUPLICATE ---------- */

    public function duplicate(Products $product): JsonResponse
    {
        $copy = $this->service->duplicate($product);

        return $this->respondCreated(
            (new ProductResource($copy))->forAdmin(),
            'Product duplicated successfully'
        );
    }

    /* ---------- IMAGES ---------- */

    public function setPrimaryImage(Request $request, Products $product): JsonResponse
    {
        $validated = $request->validate([
            'image_id' => ['required', 'integer', 'exists:product_images,id'],
        ]);

        $this->service->setPrimaryImage($product, $validated['image_id']);

        return $this->respondSuccess(
            (new ProductResource($product->fresh()->load('images')))->forAdmin(),
            'Primary image updated successfully'
        );
    }

    /* ---------- BUNDLE ---------- */

    public function syncBundle(Request $request, Products $product): JsonResponse
    {
        $validated = $request->validate([
            'bundle_items'                          => ['required', 'array', 'min:1'],
            'bundle_items.*.component_product_id'   => ['required', 'integer', 'exists:products,id'],
            'bundle_items.*.variant_id'             => ['nullable', 'integer', 'exists:product_variants,id'],
            'bundle_items.*.quantity'               => ['nullable', 'integer', 'min:1'],
            'bundle_items.*.sort_order'             => ['nullable', 'integer', 'min:0'],
        ]);

        $this->service->syncBundleItems($product, $validated['bundle_items']);

        return $this->respondSuccess(
            (new ProductResource($product->fresh()->load('bundleItems.component')))->forAdmin(),
            'Bundle items updated successfully'
        );
    }

    /* ---------- STOCK ---------- */

    public function adjustStock(Request $request, Products $product): JsonResponse
    {
        $validated = $request->validate([
            'delta' => ['required', 'integer'],
        ]);

        $product = $this->service->adjustStock($product, $validated['delta']);

        return $this->respondUpdated(
            (new ProductResource($product))->forAdmin(),
            'Stock adjusted successfully'
        );
    }
}