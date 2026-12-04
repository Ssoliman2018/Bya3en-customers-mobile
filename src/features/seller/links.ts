import { useMemo } from 'react';
import { Linking, Share } from 'react-native';

import { type LinkSummary, ledgerLinks, useSellerLedger } from '@/features/seller/demo';
import { useSellerStore } from '@/store/seller';
import { useSellerLinksStore } from '@/store/sellerLinks';
import { formatNumber } from '@/theme';
import type { ProductCardData } from '@/types/product';

const LINK_HOST = 'bayya3een.app/r/';
/** Shown before a seller registers (matches the prototype's sample seller). */
export const DEMO_SELLER_CODE = 'AHMED24';

export function currentSellerCode() {
  return useSellerStore.getState().profile?.code ?? DEMO_SELLER_CODE;
}

export function useSellerCode() {
  return useSellerStore((s) => s.profile?.code ?? DEMO_SELLER_CODE);
}

/** Small stable number per product id, used for link suffixes and demo stats. */
export function productHash(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

/** Prototype `genCode()`: `<SELLER>-<n><letter><nn>`, e.g. AHMED24-10Q80. */
export function productLinkCode(productId: string, sellerCode = currentSellerCode()) {
  const n = productHash(productId) % 100;
  return `${sellerCode}-${n}${'XKQ7MZ'[n % 6]}${((n * 37) % 90) + 10}`;
}

/** Prototype `lggen`: a fresh code per generation, `<SELLER>-<n><letter><nn>`. */
export function newLinkCode(productId: string, existing: number, sellerCode = currentSellerCode()) {
  const n = productHash(productId) % 100;
  return `${sellerCode}-${n}${'XKQ7MZPRT'[(existing + n) % 9]}${(existing * 7 + n) % 90}`;
}

export const linkDisplay = (code: string) => `${LINK_HOST}${code}`;
export const linkUrl = (code: string) => `https://${LINK_HOST}${code}`;

export function productLinkUrl(productId: string, sellerCode?: string) {
  return linkUrl(productLinkCode(productId, sellerCode));
}

/** Demo conversion rate and promoter count (prototype `convOf` / `84 + id*3`). */
export function promoStats(p: Pick<ProductCardData, 'id' | 'commissionRate'>) {
  const h = productHash(p.id);
  return {
    conv: 3.2 + (h % 5) * 0.4 + (p.commissionRate >= 10 ? 0.6 : 0),
    promoters: 84 + (h % 140) * 3,
  };
}

export function promoCaption(p: Pick<ProductCardData, 'nameAr' | 'priceEgp'>, url: string) {
  return `🔥 ${p.nameAr}\nبـ ${formatNumber(p.priceEgp)} EGP بس\nتوصيل لحد البيت والدفع عند الاستلام 👇\n${url}`;
}

/** Opens the native share sheet with the seller's referral link (copy is available there too). */
export function shareProductLink(p: ProductCardData, withCaption: boolean) {
  const url = productLinkUrl(p.id);
  return Share.share({ message: withCaption ? promoCaption(p, url) : `${p.nameAr}\n${url}` });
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

/** Links generated on this device (newest first) followed by the demo history. */
export function useSellerLinks() {
  const code = useSellerCode();
  const generated = useSellerLinksStore((s) => s.links);
  const { ledger } = useSellerLedger();
  return useMemo<LinkSummary[]>(() => {
    const mine = generated.map((l) => ({
      code: l.code,
      productId: l.productId,
      productName: l.productName,
      imageUrl: l.imageUrl,
      camp: l.camp,
      created: new Date(l.createdAt),
      clicks: 0,
      orders: 0,
      est: 0,
      conf: 0,
      isNew: true,
    }));
    return [...mine, ...(ledger ? ledgerLinks(ledger, code) : [])];
  }, [generated, ledger, code]);
}
