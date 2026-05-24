export function formatUSD(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCategoryLabel(slug: string): string {
  const labels: Record<string, string> = {
    laptops: 'Laptops',
    smartphones: 'Smartphones',
    tablets: 'Tablets',
    'mobile-accessories': 'Accessories',
  };
  return labels[slug] ?? slug.replace(/-/g, ' ');
}
