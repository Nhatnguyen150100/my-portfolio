export type BentoSize = 'featured' | 'half';

/**
 * Sizes for a 2-column bento grid: first item spans the full row, the rest
 * pair up; an unpaired last item is promoted to full width.
 */
export function getBentoSizes(total: number): BentoSize[] {
  if (total <= 0) return [];
  const sizes: BentoSize[] = ['featured'];
  const rest = total - 1;
  for (let i = 0; i < rest; i++) sizes.push('half');
  if (rest % 2 === 1) sizes[sizes.length - 1] = 'featured';
  return sizes;
}
