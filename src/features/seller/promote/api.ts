import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { type CatalogCategory, normalizeAr, searchWords } from '@/features/catalog/api';
import { commissionEgp, mapProductCard, PRODUCT_CARD_SELECT } from '@/lib/productCard';
import { supabase } from '@/lib/supabase';
import type { ProductCardData } from '@/types/product';

export type PromoteSort = 'rate' | 'earn' | 'pop';

export const PROMOTE_SORTS: [PromoteSort, string][] = [
  ['rate', 'أعلى عمولة %'],
  ['earn', 'أعلى ربح'],
  ['pop', 'الأكثر مبيعاً'],
];

export type PromoteQuery = {
  q: string;
  cat: string | null;
  sort: PromoteSort;
  min10: boolean;
};

/** Prototype `aprodList()`: commission-eligible products with the affiliate sorts. */
export function usePromoteProducts(query: PromoteQuery, categories: CatalogCategory[]) {
  return useQuery({
    queryKey: ['seller', 'promote', query, categories.length],
    placeholderData: keepPreviousData,
    queryFn: async (): Promise<ProductCardData[]> => {
      const { q, cat, sort, min10 } = query;
      let req = supabase
        .from('products')
        .select(PRODUCT_CARD_SELECT)
        .eq('status', 'live')
        .eq('is_hidden', false)
        .gte('commission_rate', min10 ? 10 : 0.01);
      if (cat) req = req.eq('category_id', cat);
      for (const w of searchWords(q)) {
        const nw = normalizeAr(w);
        const catIds = categories.filter((c) => normalizeAr(c.nameAr).includes(nw)).map((c) => c.id);
        const inCats = catIds.length ? `,category_id.in.(${catIds.join(',')})` : '';
        req = req.or(`name_ar.ilike.*${w}*,name_en.ilike.*${w}*,brand.ilike.*${w}*${inCats}`);
      }
      req =
        sort === 'pop'
          ? req.order('sold_count', { ascending: false })
          : req.order('commission_rate', { ascending: false });

      const { data, error } = await req.limit(100);
      if (error) {
        if (__DEV__) console.warn('[promote]', error.message);
        throw error;
      }
      const all = (data ?? []).map(mapProductCard);
      // The seller's real share (discount minus the customer's and Bayya3een's parts); unpromotable ones drop out.
      const shares = await supabase.rpc('affiliate_shares', { p_products: all.map((p) => p.id) });
      if (shares.error) throw shares.error;
      const share = shares.data as Record<string, number | string>;
      const list = all
        .filter((p) => share[p.id] != null && Number(share[p.id]) > 0)
        .map((p) => ({ ...p, commissionRate: Number(share[p.id]) }))
        .filter((p) => !min10 || p.commissionRate >= 10);
      if (sort === 'rate')
        list.sort((a, b) => b.commissionRate - a.commissionRate || commissionEgp(b) - commissionEgp(a));
      if (sort === 'earn') list.sort((a, b) => commissionEgp(b) - commissionEgp(a));
      return list;
    },
  });
}
