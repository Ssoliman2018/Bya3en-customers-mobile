import { useMutation, useQuery } from '@tanstack/react-query';
import { Linking, Share } from 'react-native';

import { CHANNEL_AR, type LinkSummary, useSellerKey } from '@/features/seller/ledger';
import { rewriteLocalUrl } from '@/lib/devHost';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';
import { useSellerStore } from '@/store/seller';
import { formatNumber } from '@/theme';
import type { ProductCardData } from '@/types/product';

/** The web store that serves /l/<code> (link preview, click, then the product page). */
const STORE_URL = (process.env.EXPO_PUBLIC_STORE_URL ?? 'https://bayya3een.app').replace(/\/+$/, '');
const STORE_HOST = STORE_URL.replace(/^https?:\/\//, '');

export function currentSellerCode() {
  return useSellerStore.getState().profile?.code ?? null;
}

export function useSellerCode() {
  return useSellerStore((s) => s.profile?.code ?? null);
}

export const linkDisplay = (code: string) => `${STORE_HOST}/l/${code}`;
export const productPageUrl = (slug: string) => `${STORE_URL}/p/${slug}`;
export const linkUrl = (code: string) => `${STORE_URL}/l/${code}`;

export function promoCaption(p: Pick<ProductCardData, 'nameAr' | 'priceEgp'>, url: string) {
  return `🔥 ${p.nameAr}\nبـ ${formatNumber(p.priceEgp)} EGP بس، وبخصم كمان لو طلبت من اللينك ده\nتوصيل لحد البيت 👇\n${url}`;
}

/* ── server ──────────────────────────────────────────────────────────── */

export type LinkChannel = 'whatsapp' | 'facebook' | 'instagram' | 'telegram' | 'tiktok' | 'copy';

type LinkRow = {
  id: string;
  code: string;
  channel: string;
  active: boolean;
  createdAt: string;
  productId: string;
  productName: string;
  imageUrl: string | null;
  clicks: number;
  orders: number;
  expected: number | string;
  earned: number | string;
};

const LINK_ERRORS: Record<string, string> = {
  affiliate_not_active: 'حسابك لسه بيتراجع أو متوقف، فمش هتقدر تعمل لينكات دلوقتي.',
  product_not_promotable: 'المنتج ده مش متاح للترويج دلوقتي.',
  invalid_channel: 'اختار قناة المشاركة تاني.',
  no_affiliate: 'سجّل كبيّاع الأول.',
};

export class LinkError extends Error {}

/** The seller's links with clicks, orders and commissions per link (my_affiliate_links). */
export function useSellerLinks() {
  const code = useSellerKey();
  const q = useQuery({
    queryKey: ['seller', code, 'links'],
    enabled: !!code,
    queryFn: async (): Promise<LinkSummary[]> => {
      const { data, error } = await supabase.rpc('my_affiliate_links');
      if (error) throw error;
      const now = Date.now();
      return (data as LinkRow[]).map((l) => {
        const created = new Date(l.createdAt);
        return {
          id: l.id,
          code: l.code,
          productId: l.productId,
          productName: l.productName,
          imageUrl: rewriteLocalUrl(l.imageUrl),
          camp: CHANNEL_AR[l.channel] ?? l.channel,
          created,
          clicks: Number(l.clicks),
          orders: Number(l.orders),
          est: Number(l.expected),
          conf: Number(l.earned),
          active: l.active,
          isNew: now - created.getTime() < 864e5,
        };
      });
    },
  });
  return {
    links: q.data ?? NO_LINKS,
    isLoading: q.isLoading,
    isError: q.isError,
    refetch: q.refetch,
  };
}

const NO_LINKS: LinkSummary[] = [];

export type CreatedLink = {
  id: string;
  code: string;
  url: string;
  isNew: boolean;
};

/** One link per product and channel: asking again returns the same code. */
export async function createLink(productId: string, channel: LinkChannel): Promise<CreatedLink> {
  const before = queryClient.getQueryData<LinkSummary[]>(['seller', currentSellerCode(), 'links']);
  const { data, error } = await supabase.rpc('create_affiliate_link', {
    p_product: productId,
    p_channel: channel,
  });
  if (error) {
    if (__DEV__) console.warn('[create_affiliate_link]', error.message);
    throw new LinkError(LINK_ERRORS[error.message] ?? 'ما قدرناش نعمل اللينك، جرّب تاني.');
  }
  const row = data as { id: string; code: string };
  void queryClient.invalidateQueries({
    queryKey: ['seller', currentSellerCode(), 'links'],
  });
  return {
    id: row.id,
    code: row.code,
    url: linkUrl(row.code),
    isNew: !before?.some((l) => l.id === row.id),
  };
}

export function useCreateLink() {
  return useMutation({
    mutationFn: ({ productId, channel }: { productId: string; channel: LinkChannel }) => createLink(productId, channel),
  });
}

/** Opens the native share sheet with the seller's own link for this product. */
export async function shareProductLink(p: ProductCardData, withCaption: boolean) {
  const { url } = await createLink(p.id, 'copy');
  return Share.share({
    message: withCaption ? promoCaption(p, url) : `${p.nameAr}\n${url}`,
  });
}

export type ShareChannel = 'whatsapp' | 'facebook' | 'telegram';

/** Opens the channel's own share flow with the caption + link prefilled. */
export async function shareToChannel(channel: ShareChannel, message: string, url: string) {
  const target = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(message)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`,
  }[channel];
  try {
    await Linking.openURL(target);
  } catch {
    await Share.share({ message });
  }
}

/**
 * The seller's real share of one product (discount minus the customer's and Bayya3een's parts), or null when the
 * product can't be promoted right now.
 */
export function useAffiliateShare(productId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ['affiliate-share', productId],
    enabled: enabled && !!productId,
    queryFn: async (): Promise<number | null> => {
      const { data, error } = await supabase.rpc('affiliate_shares', { p_products: [productId] });
      if (error) throw error;
      const v = (data as Record<string, number | string>)[productId!];
      return v != null && Number(v) > 0 ? Number(v) : null;
    },
  });
}
