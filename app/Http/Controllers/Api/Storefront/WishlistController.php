<?php

namespace App\Http\Controllers\Api\Storefront;

use App\Http\Controllers\Controller;
use App\Services\Wishlist\WishlistService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function __construct(protected WishlistService $wishlist) {}

    public function index(Request $request): JsonResponse
    {
        $key = $this->wishlist->resolveOwnerKey($request);

        return $this->payload($key);
    }

    public function toggle(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
        ]);

        $key = $this->wishlist->resolveOwnerKey($request);

        try {
            $added = $this->wishlist->toggle($key, (int) $validated['product_id']);
        } catch (\RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }

        $response = $this->payload($key);
        $response['added'] = $added;

        return response()->json($response);
    }

    public function remove(Request $request, int $productId): JsonResponse
    {
        $key = $this->wishlist->resolveOwnerKey($request);
        $this->wishlist->remove($key, $productId);

        return response()->json($this->payload($key));
    }

    public function clear(Request $request): JsonResponse
    {
        $key = $this->wishlist->resolveOwnerKey($request);
        $this->wishlist->clear($key);

        return response()->json($this->payload($key));
    }

    protected function payload(string $ownerKey): array
    {
        $items = $this->wishlist->list($ownerKey);

        return [
            'success'   => true,
            'items'     => $items,
            'itemIds'   => array_map(fn ($i) => $i['productId'], $items),
            'count'     => count($items),
        ];
    }
}