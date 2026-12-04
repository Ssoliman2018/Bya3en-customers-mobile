import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { commissionEgp, discountPct, mapProductCard, PRODUCT_CARD_SELECT } from '@/lib/productCard';
import { supabase } from '@/lib/supabase';
import type { CatalogFilters, CatalogSort, CatalogStoreFilter } from '@/store/catalog';
import type { ProductCardData } from '@/types/product';

export type CatalogQuery = {
  cat: string | null;
  store: CatalogStoreFilter | null;
  q: string;
  sort: CatalogSort;
  filters: CatalogFilters;
  /** null = no restriction; [] = favourites-only with nothing saved. */
  ids: string[] | null;
};

/** Spelling shortcuts from the prototype search (js/mobile/app.js `ALIASES`). */
const ALIASES: Record<string, string> = {
  سامسونج: 'samsung',
  شاومي: 'xiaomi',
  ايرفراير: 'قلاية',
  اير: 'قلاية',
  فراير: '',
  سماعات: 'سماع',
  سماعه: 'سماع',
  سماعة: 'سماع',
  عبايات: 'عباي',
  عبايه: 'عباي',
  عباية: 'عباي',
};

export function searchWords(q: string) {
  return q
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[,()*%\\"]/g, ''))
    .map((w) => (w in ALIASES ? ALIASES[w] : w))
    .filter(Boolean);
}

export const normalizeAr = (s: string) =>
  s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();

export type CatalogCategory = { id: string; nameAr: string };

export function useCatalogCategories() {
  return useQuery({
    queryKey: ['catalog', 'categories'],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<CatalogCategory[]> => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name_ar')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return (data ?? []).map((row) => ({ id: row.id, nameAr: row.name_ar }));
    },
  });
}

const PAGE = 100;

export function useCatalogProducts(query: CatalogQuery, categories: CatalogCategory[] = []) {
  return useQuery({
    queryKey: ['catalog', 'products', query, categories.length],
    placeholderData: keepPreviousData,
    queryFn: async (): Promise<ProductCardData[]> => {
      const { cat, store, q, sort, filters: f, ids } = query;
      if (ids && ids.length === 0) return [];

      let req = supabase.from('products').select(PRODUCT_CARD_SELECT);

      if (cat) req = req.eq('category_id', cat);
      if (store) req = store.merchantId ? req.eq('merchant_id', store.merchantId) : req.is('merchant_id', null);
      if (ids) req = req.in('id', ids);
      if (f.free) req = req.eq('free_shipping', true);
      if (f.fast) req = req.eq('fast_delivery', true);
      if (f.r4) req = req.gte('rating', 4.5);
      if (f.disc) req = req.not('compare_at_price_egp', 'is', null);
      if (f.brands.length) req = req.in('brand', f.brands);
      if (f.price) {
        req = req.gte('price_egp', f.price.min);
        if (f.price.max != null) req = req.lt('price_egp', f.price.max);
      }
      for (const w of searchWords(q)) {
        const nw = normalizeAr(w);
        const catIds = categories.filter((c) => normalizeAr(c.nameAr).includes(nw)).map((c) => c.id);
        const inCats = catIds.length ? `,category_id.in.(${catIds.join(',')})` : '';
        req = req.or(`name_ar.ilike.*${w}*,name_en.ilike.*${w}*,brand.ilike.*${w}*${inCats}`);
      }

      switch (sort) {
        case 'low':
          req = req.order('price_egp', { ascending: true });
          break;
        case 'high':
          req = req.order('price_egp', { ascending: false });
          break;
        case 'rate':
          req = req
            .order('rating', { ascending: false, nullsFirst: false })
            .order('reviews_count', { ascending: false });
          break;
        case 'new':
          req = req.order('created_at', { ascending: false });
          break;
        default:
          req = req.order('sold_count', { ascending: false });
      }

      const { data, error } = await req.limit(PAGE);
      if (error) {
        if (__DEV__) console.warn('[catalog]', error.message);
        throw error;
      }

      let list = (data ?? []).map(mapProductCard);
      if (f.disc) list = list.filter((p) => discountPct(p) > 0);
      if (sort === 'comm') list = [...list].sort((a, b) => commissionEgp(b) - commissionEgp(a));
      return list;
    },
  });
}

/** Brands available for the filter sheet within the current category. */
export function useCatalogBrands(cat: string | null) {
  return useQuery({
    queryKey: ['catalog', 'brands', cat],
    queryFn: async (): Promise<string[]> => {
      let req = supabase.from('products').select('brand').not('brand', 'is', null);
      if (cat) req = req.eq('category_id', cat);
      const { data, error } = await req.limit(500);
      if (error) throw error;
      return [...new Set((data ?? []).map((r: { brand: string }) => r.brand))].sort();
    },
  });
}
