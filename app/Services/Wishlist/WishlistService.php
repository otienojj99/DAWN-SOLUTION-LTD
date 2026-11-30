<?php

namespace App\Services\Wishlist;

use App\Models\Products;
use App\Models\WishlistItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WishlistService
{
    public const MAX_ITEMS = 100;

    /**
     * Resolve the owner key for the current request.
     * Merges guest wishlist into user wishlist on the fly.
     */
    public function resolveOwnerKey(Request $request): string
    {
        $user = $request->user();

        if ($user) {
            // If a guest wishlist exists for this session, merge it
            $sessionId = $request->hasSession() ? $request->session()->getId() : null;

            if ($sessionId) {
                $this->mergeGuestIntoUser('session:' . $sessionId, 'user:' . $user->id);
            }

            return 'user:' . $user->id;
        }

        $sessionId = $request->hasSession() ? $request->session()->getId() : null;

        if (! $sessionId) {
            throw new \RuntimeException('Unable to identify session.');
        }

        return 'session:' . $sessionId;
    }

    public function list(string $ownerKey): array
    {
        $items = WishlistItem::query()
            ->forOwner($ownerKey)
            ->with([
                'product.brand:id,name',
                'product.primaryImage',
            ])
            ->latest()
            ->get();

        return $items
            ->filter(fn (WishlistItem $i) => $i->product !== null)
            ->map(fn (WishlistItem $i) => $this->toPayload($i))
            ->values()
            ->all();
    }

    /**
     * Toggle — if already wishlisted, remove; if not, add.
     */
    public function toggle(string $ownerKey, int $productId): bool
    {
        $existing = WishlistItem::forOwner($ownerKey)
            ->where('product_id', $productId)
            ->first();

        if ($existing) {
            $existing->delete();
            return false;
        }

        // Max items guard
        if (WishlistItem::forOwner($ownerKey)->count() >= self::MAX_ITEMS) {
            throw new \RuntimeException(
                'Your wishlist is full (max ' . self::MAX_ITEMS . ' items). Remove some before adding more.'
            );
        }

        // Verify product exists and is visible
        $product = Products::query()->visible()->whereKey($productId)->first();
        if (! $product) {
            throw new \RuntimeException('Product is not available.');
        }

        WishlistItem::create([
            'owner_key'  => $ownerKey,
            'product_id' => $productId,
        ]);

        return true;
    }

    public function remove(string $ownerKey, int $productId): void
    {
        WishlistItem::forOwner($ownerKey)
            ->where('product_id', $productId)
            ->delete();
    }

    public function clear(string $ownerKey): void
    {
        WishlistItem::forOwner($ownerKey)->delete();
    }

    /**
     * Called on login — move guest items into the user's wishlist.
     * Duplicates (already in user's list) are dropped from the guest list.
     */
    protected function mergeGuestIntoUser(string $guestKey, string $userKey): void
    {
        $guestItems = WishlistItem::forOwner($guestKey)->get();
        if ($guestItems->isEmpty()) {
            return;
        }

        DB::transaction(function () use ($guestItems, $userKey, $guestKey) {
            $userProductIds = WishlistItem::forOwner($userKey)->pluck('product_id')->all();

            foreach ($guestItems as $item) {
                if (in_array($item->product_id, $userProductIds, true)) {
                    $item->delete();
                } else {
                    $item->update(['owner_key' => $userKey]);
                    $userProductIds[] = $item->product_id;
                }
            }
        });
    }

    protected function toPayload(WishlistItem $item): array
    {
        $p = $item->product;

        return [
            'productId' => (string) $p->id,
            'slug'      => $p->slug,
            'name'      => $p->name,
            'brand'     => $p->brand?->name ?? '',
            'image'     => $p->primaryImage->first()?->url,
            'price'     => (float) $p->effective_price,
            'oldPrice'  => $p->compare_at_price !== null ? (float) $p->compare_at_price : null,
            'inStock'   => (bool) $p->is_in_stock,
        ];
    }
}