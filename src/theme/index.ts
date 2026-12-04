export { colors, sellerColors } from './colors';
export { fontAssets, fonts } from './typography';

export const radius = {
  sm: 10,
  md: 14,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
} as const;

export function formatNumber(value: number | string | null | undefined) {
  return Number(value ?? 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function formatEgp(value: number | string | null | undefined) {
  return `${formatNumber(value)} EGP`;
}
