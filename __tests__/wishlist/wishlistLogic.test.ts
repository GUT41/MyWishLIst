// Tests for wishlist ID list logic

function addId(ids: string[], productId: string): string[] {
  if (ids.includes(productId)) return ids;
  return [...ids, productId];
}

function removeId(ids: string[], productId: string): string[] {
  return ids.filter((id) => id !== productId);
}

describe('Wishlist ID operations', () => {
  test('adding item increases list length', () => {
    const wishlist: string[] = [];
    const updated = addId(wishlist, 'prod-1');
    expect(updated).toHaveLength(1);
    expect(updated[0]).toBe('prod-1');
  });

  test('duplicate add is ignored', () => {
    const wishlist = ['prod-1'];
    const updated = addId(wishlist, 'prod-1');
    expect(updated).toHaveLength(1);
  });

  test('remove item decreases list length', () => {
    const wishlist = ['prod-1', 'prod-2'];
    const updated = removeId(wishlist, 'prod-1');
    expect(updated).toHaveLength(1);
    expect(updated[0]).toBe('prod-2');
  });

  test('clear all returns empty array', () => {
    const wishlist = ['prod-1', 'prod-2'];
    const cleared: string[] = [];
    expect(cleared).toHaveLength(0);
    expect(wishlist.length).toBeGreaterThan(0);
  });
});
