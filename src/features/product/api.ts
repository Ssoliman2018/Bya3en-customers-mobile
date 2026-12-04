import { useQuery } from '@tanstack/react-query';

import { rewriteLocalUrl } from '@/lib/devHost';
import { mapProductCard, PRODUCT_CARD_SELECT } from '@/lib/productCard';
import { supabase } from '@/lib/supabase';
import { colors } from '@/theme';
import type { ProductCardData } from '@/types/product';

export type ProductColor = { nameAr: string; hex: string };
export type ProductSize = { label: string; priceDelta: number };
export type ProductSpec = { label: string; value: string };
export type ProductPhoto = {
  url: string;
  colorHex: string | null;
  view: string | null;
  altAr: string | null;
};

export type ProductStore = {
  /** null = sold by Bayya3een itself. */
  merchantId: string | null;
  name: string;
  logo: string;
  logoBg: string;
  city: string;
  official: boolean;
};

export type ProductDetails = ProductCardData & {
  slug: string;
  categoryId: string | null;
  descriptionAr: string | null;
  soldCount: number;
  colors: ProductColor[];
  sizes: ProductSize[];
  defaultSizeIndex: number | null;
  specs: ProductSpec[];
  highlights: string[];
  photos: ProductPhoto[];
  store: ProductStore;
};

const DETAILS_SELECT =
  'id, slug, name_ar, brand, description_ar, category_id, price_egp, compare_at_price_egp, commission_rate, rating, reviews_count, sold_count, fast_delivery, free_shipping, badge_ar, colors, sizes, default_size_index, specs, highlights_ar, merchant_id, merchant_storefronts(store_name, city, governorate), product_media(url, sort_order, color_hex, view, alt_ar)';

const STORE_COLORS = ['#3D2C8D', '#0E3A5C', '#B3261E', '#7A00FF', '#1F3A93', '#C2185B', '#6B3E1E', '#0A6B37'];

const OFFICIAL_STORE: ProductStore = {
  merchantId: null,
  name: 'بياعين ماركت',
  logo: 'ب',
  logoBg: colors.violet,
  city: 'مخزن بياعين · العبور، القليوبية',
  official: true,
};

function storeFor(
  merchantId: string | null,
  m: {
    store_name: string | null;
    city: string | null;
    governorate: string | null;
  } | null,
): ProductStore {
  if (!merchantId || !m?.store_name) return OFFICIAL_STORE;
  const hash = [...merchantId].reduce((h, ch) => h + ch.charCodeAt(0), 0);
  return {
    merchantId,
    name: m.store_name,
    logo: m.store_name.trim().charAt(0),
    logoBg: STORE_COLORS[hash % STORE_COLORS.length],
    city: [m.city, m.governorate].filter(Boolean).join('، ') || 'مصر',
    official: false,
  };
}

export function useProductDetails(id: string | undefined) {
  return useQuery({
    queryKey: ['product', id],
    enabled: !!id,
    queryFn: async (): Promise<ProductDetails> => {
      const { data, error } = await supabase.from('products').select(DETAILS_SELECT).eq('id', id!).single();
      if (error) {
        if (__DEV__) console.warn('[product]', error.message);
        throw error;
      }

      const media = [...(data.product_media ?? [])].sort(
        (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order,
      );
      const merchant = Array.isArray(data.merchant_storefronts)
        ? data.merchant_storefronts[0]
        : data.merchant_storefronts;

      return {
        ...mapProductCard(data),
        slug: data.slug,
        categoryId: data.category_id,
        descriptionAr: data.description_ar,
        soldCount: data.sold_count ?? 0,
        colors: (data.colors ?? []).map((c: { name_ar: string; hex: string }) => ({
          nameAr: c.name_ar,
          hex: c.hex,
        })),
        sizes: (data.sizes ?? []).map((s: { label: string; price_delta: number }) => ({
          label: s.label,
          priceDelta: Number(s.price_delta ?? 0),
        })),
        defaultSizeIndex: data.default_size_index,
        specs: data.specs ?? [],
        highlights: data.highlights_ar ?? [],
        photos: media.map(
          (m: { url: string; color_hex: string | null; view: string | null; alt_ar: string | null }) => ({
            url: rewriteLocalUrl(m.url) ?? m.url,
            colorHex: m.color_hex,
            view: m.view,
            altAr: m.alt_ar,
          }),
        ),
        store: storeFor(data.merchant_id, merchant ?? null),
      };
    },
  });
}

/** Same category first, then other categories, like the prototype's "منتجات مشابهة". */
export function useSimilarProducts(p: ProductDetails | undefined) {
  return useQuery({
    queryKey: ['product', p?.id, 'similar'],
    enabled: !!p,
    queryFn: async (): Promise<ProductCardData[]> => {
      const same = p!.categoryId
        ? await supabase
            .from('products')
            .select(PRODUCT_CARD_SELECT)
            .eq('category_id', p!.categoryId)
            .neq('id', p!.id)
            .order('sold_count', { ascending: false })
            .limit(6)
        : { data: [], error: null };
      if (same.error) throw same.error;
      const list = (same.data ?? []).map(mapProductCard);
      if (list.length >= 6) return list;

      let others = supabase
        .from('products')
        .select(PRODUCT_CARD_SELECT)
        .neq('id', p!.id)
        .order('sold_count', { ascending: false })
        .limit(6 - list.length);
      if (p!.categoryId) others = others.neq('category_id', p!.categoryId);
      const rest = await others;
      if (rest.error) throw rest.error;
      return [...list, ...(rest.data ?? []).map(mapProductCard)];
    },
  });
}

export type StoreSummary = {
  products: ProductCardData[];
  itemsCount: number;
  rating: number | null;
};

/** Other products of the same seller plus the numbers shown on the store card. */
export function useSameStore(p: ProductDetails | undefined) {
  const merchantId = p?.store.merchantId ?? null;
  return useQuery({
    queryKey: ['store', merchantId ?? 'official', 'summary'],
    enabled: !!p,
    queryFn: async (): Promise<StoreSummary> => {
      let req = supabase.from('products').select(`${PRODUCT_CARD_SELECT}, sold_count`, { count: 'exact' });
      req = merchantId ? req.eq('merchant_id', merchantId) : req.is('merchant_id', null);
      const { data, error, count } = await req.order('sold_count', { ascending: false }).limit(50);
      if (error) throw error;

      const products = (data ?? []).map(mapProductCard);
      const rated = products.filter((x) => x.rating != null);
      const rating = rated.length ? rated.reduce((s, x) => s + (x.rating ?? 0), 0) / rated.length : null;
      return { products, itemsCount: count ?? products.length, rating };
    },
  });
}
