import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { PRODUCT_CARD_SELECT, mapProductCard } from '@/lib/productCard';
import { supabase } from '@/lib/supabase';
import type { ProductCardData } from '@/types/product';

/**
 * Demo seller ledger — a port of the prototype's seeded generator (js/mobile/app.js COMMS/WDS/CLICKS).
 * There is no per-commission backend yet, so the seller screens run on this deterministic data
 * (built from real live products) and carry the "PROTOTYPE · بيانات تجريبية" tag.
 */

export type CommissionStatus = 'pending' | 'confirmed' | 'available' | 'withdrawn' | 'cancelled';

export type Commission = {
  id: number;
  order: string;
  product: ProductCardData;
  qty: number;
  price: number;
  rate: number;
  amount: number;
  status: CommissionStatus;
  placed: Date;
  delivered: Date;
  availOn: Date;
  channel: string;
  city: string;
  reason: string | null;
  hold: string | null;
  wd: string | null;
  paidOn: Date | null;
};

export type Ledger = {
  today: Date;
  days: Date[];
  clicks: number[];
  comms: Commission[];
};

export const NDAYS = 90;
export const CHANNELS = ['واتساب', 'فيسبوك', 'تيليجرام', 'إنستجرام'];
const CITIES = [
  'القاهرة',
  'الجيزة',
  'القاهرة',
  'الإسكندرية',
  'الدقهلية',
  'الغربية',
  'الشرقية',
  'الجيزة',
  'القليوبية',
  'أسيوط',
];
const DAY_MS = 864e5;

export const MONTHS = [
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
export const WEEKDAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];

export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const dayKey = (d: Date) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
/** "19 نوفمبر" */
export const dshort = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const sumAmount = (cs: Commission[]) => cs.reduce((s, c) => s + c.amount, 0);

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function buildLedger(products: ProductCardData[], today = startOfToday()): Ledger {
  let seed = 20261117;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const days = Array.from({ length: NDAYS }, (_, i) => addDays(today, -(NDAYS - 1 - i)));
  const clicks = days.map((d, i) => {
    const wk = d.getDay() === 5 || d.getDay() === 4 ? 1.35 : 1;
    return Math.round((14 + i * 0.22) * wk * (0.75 + rnd() * 0.5));
  });

  const comms: Commission[] = [];
  if (!products.length) return { today, days, clicks, comms };

  const withdrawnBefore = addDays(today, -22);
  let ordN = 58120;
  days.forEach((d, i) => {
    const n = Math.floor(clicks[i] * (0.028 + rnd() * 0.024) + rnd() * 0.6);
    for (let k = 0; k < n; k++) {
      const p = products[Math.floor(rnd() * products.length)];
      const qty = p.priceEgp < 400 && rnd() > 0.6 ? 2 : 1;
      const amount = Math.round((p.priceEgp * qty * p.commissionRate) / 100);
      const delivered = addDays(d, p.fastDelivery ? 1 : 3);
      const availOn = addDays(delivered, 14);
      const cancel = rnd() < 0.07;
      let status: CommissionStatus;
      if (cancel) status = 'cancelled';
      else if (today < delivered) status = 'pending';
      else if (today < availOn) status = 'confirmed';
      else if (d < withdrawnBefore) status = 'withdrawn';
      else status = 'available';
      const channel = CHANNELS[Math.floor(rnd() * 4)];
      const city = CITIES[Math.floor(rnd() * CITIES.length)];
      const reason = cancel ? (rnd() > 0.5 ? 'العميل لغى الطلب' : 'المنتج اترجع خلال فترة الاسترجاع') : null;
      comms.push({
        id: ordN,
        order: `BY-${ordN++}`,
        product: p,
        qty,
        price: p.priceEgp * qty,
        rate: p.commissionRate,
        amount,
        status,
        placed: d,
        delivered,
        availOn,
        channel,
        city,
        reason,
        hold: null,
        wd: null,
        paidOn: null,
      });
    }
  });
  comms.reverse();

  const confirmed = comms.filter((c) => c.status === 'confirmed');
  if (confirmed[0]) confirmed[0].hold = 'العميل فتح نزاع على الطلب. العمولة متوقفة لحد ما الإدارة تراجع.';
  if (confirmed[3]) confirmed[3].hold = 'العميل طلب استرجاع. العمولة متوقفة لحد ما طلب الاسترجاع يتقفل.';

  const batches: [string, number, (c: Commission) => boolean][] = [
    ['WD-30156', -43, (c) => c.placed < addDays(today, -60)],
    ['WD-30291', -24, (c) => c.placed >= addDays(today, -60) && c.placed < addDays(today, -42)],
    ['WD-30418', -4, (c) => c.placed >= addDays(today, -42)],
  ];
  const withdrawn = comms.filter((c) => c.status === 'withdrawn');
  for (const [id, paidOffset, inBatch] of batches) {
    for (const c of withdrawn.filter(inBatch)) {
      c.wd = id;
      c.paidOn = addDays(today, paidOffset);
    }
  }

  return { today, days, clicks, comms };
}

export function ledgerTotals({ today, clicks, comms }: Ledger) {
  const by = (s: CommissionStatus) => sumAmount(comms.filter((c) => c.status === s));
  const age = (c: Commission) => (today.getTime() - c.placed.getTime()) / DAY_MS;
  const nonCancelled = comms.filter((c) => c.status !== 'cancelled');
  const clicks30 = clicks.slice(-30).reduce((a, b) => a + b, 0);
  const clicksPrev = clicks.slice(-60, -30).reduce((a, b) => a + b, 0);
  const o30 = comms.filter((c) => age(c) < 30).length;
  const nextAvailable = comms
    .filter((c) => c.status === 'confirmed' && !c.hold)
    .sort((a, b) => a.availOn.getTime() - b.availOn.getTime())[0];
  const top30 = new Map<string, { product: ProductCardData; amount: number }>();
  for (const c of nonCancelled.filter((x) => age(x) < 30)) {
    const row = top30.get(c.product.id) ?? { product: c.product, amount: 0 };
    row.amount += c.amount;
    top30.set(c.product.id, row);
  }

  return {
    available: by('available'),
    pending: by('pending'),
    confirmed: by('confirmed'),
    total: sumAmount(nonCancelled),
    sales: nonCancelled.reduce((s, c) => s + c.price, 0),
    salesCount: nonCancelled.length,
    pendingCount: comms.filter((c) => c.status === 'pending').length,
    clicks30,
    clicksPrev,
    o30,
    conv: clicks30 ? (o30 / clicks30) * 100 : 0,
    delivered30: comms.filter(
      (c) => age(c) < 30 && (c.status === 'confirmed' || c.status === 'available' || c.status === 'withdrawn'),
    ).length,
    nextAvailable,
    topProducts: [...top30.values()].sort((a, b) => b.amount - a.amount).slice(0, 4),
  };
}

export type ChartPoint = { d0: Date; d1: Date; v: number; weekly: boolean };

/** Prototype `series()`: earnings / orders / clicks per day (7/30 days) or per week (90 days), oldest first. */
export function ledgerSeries(
  { days, clicks, comms }: Ledger,
  range: 7 | 30 | 90,
  kind: 'earn' | 'orders' | 'clicks',
): ChartPoint[] {
  const step = range === 90 ? 7 : 1;
  const out: ChartPoint[] = [];
  for (let i = NDAYS - range; i < NDAYS; i += step) {
    const ds = days.slice(i, i + step);
    const keys = new Set(ds.map(dayKey));
    const cs = comms.filter((c) => keys.has(dayKey(c.placed)) && c.status !== 'cancelled');
    const v =
      kind === 'earn'
        ? sumAmount(cs)
        : kind === 'orders'
          ? cs.length
          : clicks.slice(i, i + step).reduce((a, b) => a + b, 0);
    out.push({ d0: ds[0], d1: ds[ds.length - 1], v, weekly: step > 1 });
  }
  return out;
}

export const earningsSeries = (ledger: Ledger, range: 7 | 30 | 90) => ledgerSeries(ledger, range, 'earn');

export function pctChange(a: number, b: number) {
  return b ? Math.round(((a - b) / b) * 100) : 0;
}

export type LinkSummary = {
  code: string;
  productId: string;
  productName: string;
  imageUrl: string | null;
  camp: string;
  created: Date;
  clicks: number;
  orders: number;
  est: number;
  conf: number;
  isNew: boolean;
};

const CHANNEL_LETTER: Record<string, string> = { واتساب: 'W', فيسبوك: 'F', تيليجرام: 'T', إنستجرام: 'I' };

const shortNumber = (id: string) => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 100;
};

/** Prototype `LINKS`: one link per product × channel, derived from the commissions so totals reconcile. */
export function ledgerLinks({ clicks, comms }: Ledger, sellerCode: string): LinkSummary[] {
  const groups = new Map<string, Commission[]>();
  for (const c of comms) {
    const k = `${c.product.id}|${c.channel}`;
    groups.set(k, [...(groups.get(k) ?? []), c]);
  }
  const totalClicks = clicks.reduce((a, b) => a + b, 0);
  const totalOrders = comms.length || 1;
  let n = 0;
  const out: LinkSummary[] = [];
  for (const [, cs] of groups) {
    n++;
    const { product, channel } = cs[0];
    const first = cs.reduce((a, c) => (c.placed < a ? c.placed : a), cs[0].placed);
    out.push({
      code: `${sellerCode}-${shortNumber(product.id)}${CHANNEL_LETTER[channel] ?? 'W'}${((n * 37) % 90) + 10}`,
      productId: product.id,
      productName: product.nameAr,
      imageUrl: product.imageUrl,
      camp: channel,
      created: addDays(first, -2),
      clicks: Math.round(((totalClicks * cs.length) / totalOrders) * (0.85 + ((n * 13) % 30) / 100)),
      orders: cs.length,
      est: sumAmount(cs.filter((c) => c.status === 'pending' || c.status === 'confirmed')),
      conf: sumAmount(cs.filter((c) => c.status === 'available' || c.status === 'withdrawn')),
      isNew: false,
    });
  }
  return out.sort((a, b) => b.created.getTime() - a.created.getTime());
}

async function fetchDemoProducts(): Promise<ProductCardData[]> {
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_CARD_SELECT)
    .eq('status', 'live')
    .eq('is_hidden', false)
    .gt('commission_rate', 0)
    .order('sold_count', { ascending: false })
    .order('id')
    .limit(24);
  if (error) throw error;
  return (data ?? [])
    .map(mapProductCard)
    .filter((p) => p.imageUrl)
    .slice(0, 16);
}

export function useSellerLedger() {
  const products = useQuery({ queryKey: ['seller', 'demo-products'], queryFn: fetchDemoProducts });
  const ledger = useMemo(() => (products.data ? buildLedger(products.data) : null), [products.data]);
  return { ledger, isLoading: products.isLoading, isError: products.isError, refetch: products.refetch };
}

export type Withdrawal = {
  id: string;
  amount: number;
  method: 'vf' | 'ip' | 'bank';
  status: 'pending' | 'confirmed' | 'withdrawn' | 'cancelled';
  date: Date;
  paid: Date | null;
  reason: string | null;
};

/** Prototype `WDS`: the paid batches from the ledger plus one rejected request. */
export function ledgerWithdrawals({ today, comms }: Ledger): Withdrawal[] {
  const paid = new Map<string, { amount: number; paidOn: Date }>();
  for (const c of comms) {
    if (!c.wd || !c.paidOn) continue;
    const row = paid.get(c.wd) ?? { amount: 0, paidOn: c.paidOn };
    row.amount += c.amount;
    paid.set(c.wd, row);
  }
  const methods: Record<string, Withdrawal['method']> = { 'WD-30418': 'vf', 'WD-30291': 'ip', 'WD-30156': 'vf' };
  const out: Withdrawal[] = [...paid].map(([id, w]) => ({
    id,
    amount: w.amount,
    method: methods[id] ?? 'vf',
    status: 'withdrawn',
    date: addDays(w.paidOn, -1),
    paid: w.paidOn,
    reason: null,
  }));
  out.push({
    id: 'WD-30377',
    amount: 300,
    method: 'bank',
    status: 'cancelled',
    date: addDays(today, -25),
    paid: null,
    reason: 'رقم الحساب البنكي مش مطابق للاسم. المبلغ رجع لرصيدك.',
  });
  return out.sort((a, b) => b.date.getTime() - a.date.getTime());
}
