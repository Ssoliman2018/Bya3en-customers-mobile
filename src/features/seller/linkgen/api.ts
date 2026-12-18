import { useQuery } from '@tanstack/react-query';

import { mapProductCard, PRODUCT_CARD_SELECT } from '@/lib/productCard';
import { supabase } from '@/lib/supabase';
import type { ProductCardData } from '@/types/product';

/** The product to generate a link for (with the seller's real share); without an id, the highest-commission live product. */
export function useLinkProduct(id: string | null) {
  return useQuery({
    queryKey: ['seller', 'link-product', id],
    queryFn: async (): Promise<ProductCardData | null> => {
      let req = supabase.from('products').select(PRODUCT_CARD_SELECT).eq('status', 'live').eq('is_hidden', false);
      req = id ? req.eq('id', id) : req.gt('commission_rate', 0).order('commission_rate', { ascending: false });
      const { data, error } = await req.limit(1);
      if (error) throw error;
      if (!data?.[0]) return null;
      const product = mapProductCard(data[0]);
      // The seller's real share: the merchant's discount minus what goes to the customer and Bayya3een.
      const share = await supabase.rpc('affiliate_share_pct', {
        p_product: product.id,
      });
      return {
        ...product,
        commissionRate: share.error ? 0 : Number(share.data ?? 0),
      };
    },
  });
}
