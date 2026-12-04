import { useQuery } from '@tanstack/react-query';

import { mapProductCard, PRODUCT_CARD_SELECT } from '@/lib/productCard';
import { supabase } from '@/lib/supabase';
import type { ProductCardData } from '@/types/product';

/** The product to generate a link for; without an id, the highest-commission live product. */
export function useLinkProduct(id: string | null) {
  return useQuery({
    queryKey: ['seller', 'link-product', id],
    queryFn: async (): Promise<ProductCardData | null> => {
      let req = supabase.from('products').select(PRODUCT_CARD_SELECT).eq('status', 'live').eq('is_hidden', false);
      req = id ? req.eq('id', id) : req.gt('commission_rate', 0).order('commission_rate', { ascending: false });
      const { data, error } = await req.limit(1);
      if (error) throw error;
      return data?.[0] ? mapProductCard(data[0]) : null;
    },
  });
}
