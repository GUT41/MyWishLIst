import { useWishlistStore } from '../store/useWishlistStore';

export function useWishlist(productId?: string) {
  const ids = useWishlistStore((s) => s.ids);
  const addItem = useWishlistStore((s) => s.addItem);
  const removeItem = useWishlistStore((s) => s.removeItem);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted);

  const wishlisted = productId ? isWishlisted(productId) : false;

  function toggleWishlist() {
    if (!productId) return;
    if (wishlisted) removeItem(productId);
    else addItem(productId);
  }

  return {
    ids,
    wishlisted,
    toggleWishlist,
    count: ids.length,
  };
}
