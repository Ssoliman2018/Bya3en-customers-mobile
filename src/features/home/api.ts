import { useQuery } from '@tanstack/react-query';

import { rewriteLocalUrl } from '@/lib/devHost';
import { mapProductCard, PRODUCT_CARD_SELECT } from '@/lib/productCard';
import { supabase } from '@/lib/supabase';
import type { ProductCardData } from '@/types/product';

export type { ProductCardData };

export type HomeBanner = {
  id: string;
  brandAr: string | null;
  titleAr: string;
  subtitleAr: string | null;
  priceLabelAr: string | null;
  ctaAr: string | null;
  imageUrl: string | null;
  bgColor: string | null;
  linkType: 'none' | 'product' | 'category' | 'url';
  linkValue: string | null;
};

export type HomeCategory = {
  id: string;
  nameAr: string;
};

export function useHomeBanners() {
  return useQuery({
    queryKey: ['home', 'banners'],
    queryFn: async (): Promise<HomeBanner[]> => {
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('home_banners')
        .select(
          'id, brand_ar, title_ar, subtitle_ar, price_label_ar, cta_ar, image_url, bg_color, link_type, link_value',
        )
        .eq('is_active', true)
        .or(`starts_at.is.null,starts_at.lte.${now}`)
        .or(`ends_at.is.null,ends_at.gte.${now}`)
        .order('sort_order', { ascending: true });

      if (error) {
        if (__DEV__) console.warn('[home_banners]', error.message);
        throw error;
      }

      return (data ?? []).map((row) => ({
        id: row.id,
        brandAr: row.brand_ar,
        titleAr: row.title_ar,
        subtitleAr: row.subtitle_ar,
        priceLabelAr: row.price_label_ar,
        ctaAr: row.cta_ar,
        imageUrl: rewriteLocalUrl(row.image_url),
        bgColor: row.bg_color,
        linkType: row.link_type ?? 'none',
        linkValue: row.link_value,
      }));
    },
  });
}

export type FlashDeal = {
  id: string;
  nameAr: string;
  priceEgp: number;
  compareAtEgp: number | null;
  commissionRate: number;
  imageUrl: string | null;
  soldPct: number;
};

export function useFlashDeals() {
  return useQuery({
    queryKey: ['home', 'flash-deals'],
    queryFn: async (): Promise<FlashDeal[]> => {
      const { data, error } = await supabase
        .from('products')
        .select(
          'id, name_ar, price_egp, compare_at_price_egp, commission_rate, stock, sold_count, product_media(url, sort_order)',
        )
        .not('flash_deal_rank', 'is', null)
        .order('flash_deal_rank', { ascending: true })
        .limit(10);

      if (error) {
        if (__DEV__) console.warn('[flash_deals]', error.message);
        throw error;
      }

      return (data ?? []).map((row) => {
        const media = [...(row.product_media ?? [])].sort((a, b) => a.sort_order - b.sort_order);
        const sold = row.sold_count ?? 0;
        const stock = row.stock ?? 0;
        return {
          id: row.id,
          nameAr: row.name_ar,
          priceEgp: Number(row.price_egp),
          compareAtEgp: row.compare_at_price_egp == null ? null : Number(row.compare_at_price_egp),
          commissionRate: Number(row.commission_rate ?? 0),
          imageUrl: rewriteLocalUrl(media[0]?.url),
          soldPct: sold + stock > 0 ? Math.round((sold / (sold + stock)) * 100) : 0,
        };
      });
    },
  });
}

export type FeaturedProduct = {
  id: string;
  productId: string;
  labelAr: string;
  nameAr: string;
  priceEgp: number;
  compareAtEgp: number | null;
  commissionRate: number;
  imageUrl: string | null;
};

export function useHomeFeatured() {
  return useQuery({
    queryKey: ['home', 'featured'],
    queryFn: async (): Promise<FeaturedProduct[]> => {
      const { data, error } = await supabase
        .from('home_featured')
        .select(
          'id, label_ar, image_url, products(id, name_ar, price_egp, compare_at_price_egp, commission_rate, product_media(url, sort_order))',
        )
        .order('sort_order', { ascending: true })
        .limit(3);

      if (error) {
        if (__DEV__) console.warn('[home_featured]', error.message);
        throw error;
      }

      return (data ?? []).flatMap((row) => {
        const p = Array.isArray(row.products) ? row.products[0] : row.products;
        if (!p) return [];
        const media = [...(p.product_media ?? [])].sort((a, b) => a.sort_order - b.sort_order);
        return [
          {
            id: row.id,
            productId: p.id,
            labelAr: row.label_ar,
            nameAr: p.name_ar,
            priceEgp: Number(p.price_egp),
            compareAtEgp: p.compare_at_price_egp == null ? null : Number(p.compare_at_price_egp),
            commissionRate: Number(p.commission_rate ?? 0),
            imageUrl: rewriteLocalUrl(row.image_url ?? media[0]?.url),
          },
        ];
      });
    },
  });
}

export type TrendingProduct = {
  id: string;
  nameAr: string;
  priceEgp: number;
  imageUrl: string | null;
  searchGrowthPct: number | null;
};

export function useTrendingProducts() {
  return useQuery({
    queryKey: ['home', 'trending'],
    queryFn: async (): Promise<TrendingProduct[]> => {
      const { data, error } = await supabase
        .from('products')
        .select('id, name_ar, price_egp, search_growth_pct, product_media(url, sort_order)')
        .not('trending_rank', 'is', null)
        .order('trending_rank', { ascending: true })
        .limit(4);

      if (error) {
        if (__DEV__) console.warn('[trending]', error.message);
        throw error;
      }

      return (data ?? []).map((row) => {
        const media = [...(row.product_media ?? [])].sort((a, b) => a.sort_order - b.sort_order);
        return {
          id: row.id,
          nameAr: row.name_ar,
          priceEgp: Number(row.price_egp),
          imageUrl: rewriteLocalUrl(media[0]?.url),
          searchGrowthPct: row.search_growth_pct,
        };
      });
    },
  });
}

/** Top sellers by units sold; in بيع mode the caller re-sorts by commission. */
export function useBestSellers() {
  return useQuery({
    queryKey: ['home', 'best-sellers'],
    queryFn: async (): Promise<ProductCardData[]> => {
      const { data, error } = await supabase
        .from('products')
        .select(PRODUCT_CARD_SELECT)
        .order('sold_count', { ascending: false })
        .limit(24);

      if (error) {
        if (__DEV__) console.warn('[best_sellers]', error.message);
        throw error;
      }

      return (data ?? []).map(mapProductCard);
    },
  });
}

export function useHomeCategories() {
  return useQuery({
    queryKey: ['home', 'categories'],
    queryFn: async (): Promise<HomeCategory[]> => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name_ar')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .limit(8);

      if (error) throw error;

      return (data ?? []).map((row) => ({ id: row.id, nameAr: row.name_ar }));
    },
  });
}
