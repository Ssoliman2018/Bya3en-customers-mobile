import { rewriteLocalUrl } from '@/lib/devHost';
import type { ProductCardData } from '@/types/product';

/** Columns needed to render `ProductCard` / `ProductListCard`. */
export const PRODUCT_CARD_SELECT =
  'id, name_ar, brand, price_egp, compare_at_price_egp, commission_rate, rating, reviews_count, fast_delivery, free_shipping, badge_ar, merchant_storefronts(store_name), product_media(url, sort_order)';

type ProductCardRow = {
  id: string;
  name_ar: string;
  brand: string | null;
  price_egp: number | string;
  compare_at_price_egp: number | string | null;
  commission_rate: number | string | null;
  rating: number | string | null;
  reviews_count: number | null;
  fast_delivery: boolean | null;
  free_shipping: boolean | null;
  badge_ar: string | null;
  merchant_storefronts: { store_name: string | null } | { store_name: string | null }[] | null;
  product_media: { url: string; sort_order: number }[] | null;
};

export function mapProductCard(row: ProductCardRow): ProductCardData {
  const media = [...(row.product_media ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const merchant = Array.isArray(row.merchant_storefronts) ? row.merchant_storefronts[0] : row.merchant_storefronts;
  return {
    id: row.id,
    nameAr: row.name_ar,
    brand: row.brand,
    priceEgp: Number(row.price_egp),
    compareAtEgp: row.compare_at_price_egp == null ? null : Number(row.compare_at_price_egp),
    commissionRate: Number(row.commission_rate ?? 0),
    rating: row.rating == null ? null : Number(row.rating),
    reviewsCount: row.reviews_count ?? 0,
    fastDelivery: row.fast_delivery ?? false,
    freeShipping: row.free_shipping ?? false,
    badgeAr: row.badge_ar,
    sellerName: merchant?.store_name ?? 'بياعين ماركت',
    imageUrl: rewriteLocalUrl(media[0]?.url),
  };
}

export function discountPct(p: Pick<ProductCardData, 'priceEgp' | 'compareAtEgp'>) {
  return p.compareAtEgp && p.compareAtEgp > p.priceEgp
    ? Math.round(((p.compareAtEgp - p.priceEgp) / p.compareAtEgp) * 100)
    : 0;
}

export function commissionEgp(p: Pick<ProductCardData, 'priceEgp' | 'commissionRate'>) {
  return Math.round((p.priceEgp * p.commissionRate) / 100);
}

const DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];

const MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

function deliveryDay(fast: boolean) {
  const d = new Date();
  d.setDate(d.getDate() + (fast ? 1 : 3));
  return d;
}

export function deliveryLabel(fast: boolean) {
  if (fast) return 'يوصل بكرة';
  return `يوصل ${DAYS[deliveryDay(fast).getDay()]}`;
}

/** "الأحد 23 نوفمبر" — the details screen's "هيوصلك …" line. */
export function deliveryDate(fast: boolean) {
  const d = deliveryDay(fast);
  return {
    day: DAYS[d.getDay()],
    date: d.getDate(),
    month: MONTHS[d.getMonth()],
  };
}
