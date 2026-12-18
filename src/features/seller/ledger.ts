import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { rewriteLocalUrl } from '@/lib/devHost';
import { supabase } from '@/lib/supabase';
import { useSellerStore } from '@/store/seller';
import type { ProductCardData } from '@/types/product';

/**
 * The seller's real numbers: commissions, daily clicks/orders/earnings and the balance, all from the server
 * (my_affiliate_commissions, my_affiliate_daily, my_affiliate_balance). The screens read them as one `Ledger`.
 */

export type CommissionStatus = 'pending' | 'confirmed' | 'available' | 'withdrawn' | 'cancelled';

export type Commission = {
  id: string;
  order: string;
  product: ProductCardData;
  qty: number;
  price: number;
  rate: number;
  amount: number;
  status: CommissionStatus;
  placed: Date;
  /** Delivery date, or the expected one while the order is on its way. */
  delivered: Date;
  availOn: Date;
  channel: string;
  city: string;
  reason: string | null;
  hold: string | null;
  wd: string | null;
  paidOn: Date | null;
};

export type Balance = {
  pending: number;
  confirmed: number;
  nextAvailableAt: Date | null;
  earned: number;
  withdrawn: number;
  requested: number;
  /** Can go below zero after a return that came back after a withdrawal. */
  balance: number;
  minWithdraw: number;
  holdDays: number;
};

export type Ledger = {
  today: Date;
  days: Date[];
  clicks: number[];
  orders: number[];
  earned: number[];
  comms: Commission[];
  balance: Balance;
};

export const NDAYS = 90;

/** Server channel → label. Same keys as create_affiliate_link. */
export const CHANNEL_AR: Record<string, string> = {
  whatsapp: 'واتساب',
  facebook: 'فيسبوك',
  instagram: 'إنستجرام',
  telegram: 'تيليجرام',
  tiktok: 'تيك توك',
  copy: 'لينك منسوخ',
};
export const CHANNELS = Object.values(CHANNEL_AR);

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
/** "19 نوفمبر" */
export const dshort = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const sumAmount = (cs: Commission[]) => cs.reduce((s, c) => s + c.amount, 0);

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/* ── server rows ─────────────────────────────────────────────────────── */

type CommissionRow = {
  id: string;
  status: 'pending' | 'confirmed' | 'available' | 'cancelled' | 'reversed';
  orderCode: string;
  productId: string;
  productName: string;
  imageUrl: string | null;
  qty: number;
  returnedQty: number;
  listPrice: number | string;
  pct: number | string;
  amount: number | string;
  /** What it was worth before a cancel or return; shown crossed out on cancelled rows. */
  originalAmount: number | string;
  governorate: string | null;
  channel: string | null;
  returnOpen: boolean;
  /** A fraud signal was found; the team decides before it can be withdrawn. */
  underReview?: boolean;
  createdAt: string;
  confirmedAt: string | null;
  availableAt: string | null;
  note: string | null;
};

type DailyRow = {
  day: string;
  clicks: number;
  orders: number;
  earned: number | string;
};

type BalanceRow = Record<keyof Omit<Balance, 'nextAvailableAt'>, number | string> & { nextAvailableAt: string | null };

const RETURN_HOLD = 'العميل طلب استرجاع. العمولة متوقفة لحد ما طلب الاسترجاع يتقفل.';
const REVIEW_HOLD = 'الطلب ده بيتراجع من فريق بياعين قبل ما العمولة تبقى متاحة.';

function toCommission(r: CommissionRow, holdDays: number): Commission {
  const placed = new Date(r.createdAt);
  const delivered = r.confirmedAt ? new Date(r.confirmedAt) : addDays(placed, 3);
  const availOn = r.availableAt ? new Date(r.availableAt) : addDays(delivered, holdDays);
  const listPrice = Number(r.listPrice);
  const pct = Number(r.pct);
  const cancelled = r.status === 'cancelled' || r.status === 'reversed';
  const returned = r.returnedQty > 0 && !cancelled ? ` (اترجع منها ${r.returnedQty})` : '';
  return {
    id: r.id,
    order: r.orderCode,
    product: {
      id: r.productId,
      nameAr: r.productName + returned,
      brand: null,
      priceEgp: listPrice,
      compareAtEgp: null,
      commissionRate: pct,
      rating: null,
      reviewsCount: 0,
      fastDelivery: false,
      freeShipping: false,
      badgeAr: null,
      sellerName: '',
      imageUrl: rewriteLocalUrl(r.imageUrl),
    },
    qty: r.qty,
    price: listPrice * r.qty,
    rate: pct,
    amount: Number(cancelled ? r.originalAmount : r.amount),
    status: r.status === 'cancelled' || r.status === 'reversed' ? 'cancelled' : r.status,
    placed,
    delivered,
    availOn,
    channel: CHANNEL_AR[r.channel ?? 'copy'] ?? 'لينك منسوخ',
    city: r.governorate ?? '',
    reason: cancelled
      ? (r.note ?? (r.status === 'reversed' ? 'المنتج اترجع خلال فترة الاسترجاع' : 'الطلب اتلغى'))
      : null,
    hold: cancelled ? null : r.returnOpen ? RETURN_HOLD : r.underReview ? REVIEW_HOLD : null,
    wd: null,
    paidOn: null,
  };
}

function toBalance(r: BalanceRow): Balance {
  return {
    pending: Number(r.pending),
    confirmed: Number(r.confirmed),
    nextAvailableAt: r.nextAvailableAt ? new Date(r.nextAvailableAt) : null,
    earned: Number(r.earned),
    withdrawn: Number(r.withdrawn),
    requested: Number(r.requested),
    balance: Number(r.balance),
    minWithdraw: Number(r.minWithdraw),
    holdDays: Number(r.holdDays),
  };
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw error;
  return data as T;
}

/** Query keys carry the seller code, so another account never sees a cached ledger. */
export function useSellerKey() {
  return useSellerStore((s) => s.profile?.code ?? null);
}

export function useBalance() {
  const code = useSellerKey();
  return useQuery({
    queryKey: ['seller', code, 'balance'],
    enabled: !!code,
    queryFn: async () => toBalance(await rpc<BalanceRow>('my_affiliate_balance')),
  });
}

export function useSellerLedger() {
  const code = useSellerKey();
  const balance = useBalance();
  const comms = useQuery({
    queryKey: ['seller', code, 'commissions'],
    enabled: !!code,
    queryFn: () => rpc<CommissionRow[]>('my_affiliate_commissions', { p_limit: 200 }),
  });
  const daily = useQuery({
    queryKey: ['seller', code, 'daily'],
    enabled: !!code,
    queryFn: () => rpc<DailyRow[]>('my_affiliate_daily', { p_days: NDAYS }),
  });

  const ledger = useMemo<Ledger | null>(() => {
    if (!balance.data || !comms.data || !daily.data) return null;
    const today = startOfToday();
    const rows = daily.data;
    return {
      today,
      days: rows.map((d) => {
        const [y, m, day] = d.day.split('-').map(Number);
        return new Date(y, m - 1, day);
      }),
      clicks: rows.map((d) => Number(d.clicks)),
      orders: rows.map((d) => Number(d.orders)),
      earned: rows.map((d) => Number(d.earned)),
      comms: comms.data.map((r) => toCommission(r, balance.data.holdDays)),
      balance: balance.data,
    };
  }, [balance.data, comms.data, daily.data]);

  return {
    ledger,
    isLoading: balance.isLoading || comms.isLoading || daily.isLoading,
    isError: balance.isError || comms.isError || daily.isError,
    refetch: () => Promise.all([balance.refetch(), comms.refetch(), daily.refetch()]),
  };
}

const sumLast = (xs: number[], from: number, to?: number) => xs.slice(from, to).reduce((a, b) => a + b, 0);

export function ledgerTotals({ today, clicks, orders, comms, balance }: Ledger) {
  const age = (c: Commission) => (today.getTime() - c.placed.getTime()) / DAY_MS;
  const nonCancelled = comms.filter((c) => c.status !== 'cancelled');
  const clicks30 = sumLast(clicks, -30);
  const clicksPrev = sumLast(clicks, -60, -30);
  const o30 = sumLast(orders, -30);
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
    available: Math.max(0, balance.balance),
    pending: balance.pending,
    confirmed: balance.confirmed,
    total: sumAmount(nonCancelled),
    sales: nonCancelled.reduce((s, c) => s + c.price, 0),
    salesCount: nonCancelled.length,
    pendingCount: comms.filter((c) => c.status === 'pending').length,
    clicks30,
    clicksPrev,
    o30,
    conv: clicks30 ? (o30 / clicks30) * 100 : 0,
    delivered30: comms.filter((c) => age(c) < 30 && (c.status === 'confirmed' || c.status === 'available')).length,
    nextAvailable,
    topProducts: [...top30.values()].sort((a, b) => b.amount - a.amount).slice(0, 4),
  };
}

export type ChartPoint = { d0: Date; d1: Date; v: number; weekly: boolean };

/** Earnings / orders / clicks per day (7/30 days) or per week (90 days), oldest first. */
export function ledgerSeries(ledger: Ledger, range: 7 | 30 | 90, kind: 'earn' | 'orders' | 'clicks'): ChartPoint[] {
  const { days } = ledger;
  const values = kind === 'earn' ? ledger.earned : kind === 'orders' ? ledger.orders : ledger.clicks;
  const step = range === 90 ? 7 : 1;
  const out: ChartPoint[] = [];
  for (let i = Math.max(0, days.length - range); i < days.length; i += step) {
    const ds = days.slice(i, i + step);
    out.push({
      d0: ds[0],
      d1: ds[ds.length - 1],
      v: sumLast(values, i, i + step),
      weekly: step > 1,
    });
  }
  return out;
}

export const earningsSeries = (ledger: Ledger, range: 7 | 30 | 90) => ledgerSeries(ledger, range, 'earn');

export function pctChange(a: number, b: number) {
  return b ? Math.round(((a - b) / b) * 100) : 0;
}

export type LinkSummary = {
  id: string;
  code: string;
  productId: string;
  productName: string;
  imageUrl: string | null;
  camp: string;
  created: Date;
  clicks: number;
  orders: number;
  /** Commissions still waiting (pending + confirmed). */
  est: number;
  /** Commissions already available. */
  conf: number;
  active: boolean;
  isNew: boolean;
};

export type Withdrawal = {
  id: string;
  /** Server id, for cancelling a waiting request. */
  uuid: string;
  amount: number;
  method: 'vf' | 'ip' | 'bank';
  account: string | null;
  status: 'pending' | 'confirmed' | 'withdrawn' | 'cancelled';
  date: Date;
  paid: Date | null;
  reason: string | null;
  reference: string | null;
};
