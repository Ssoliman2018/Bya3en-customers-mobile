import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { loadSellerProfile } from '@/features/seller/api';
import { useSellerKey } from '@/features/seller/ledger';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';
import { useSellerStore } from '@/store/seller';

/**
 * The seller's membership from the server (my_affiliate_membership). Starter is free and has no end; Pro and
 * Elite are paid for 90 days and unlock tools, not a higher commission. When a paid package ends the seller is
 * back on Starter and every link keeps working.
 */

export type MembershipState = 'active' | 'expiring' | 'expired';
/** What old links do once the membership lapses (prototype `affLinkMode`, policy `grace_then_pause`). */
export type LinkMode = 'active' | 'grace' | 'paused';

export const AFFILIATE_GRACE_DAYS = 7;
export type Tier = 1 | 2 | 3;

export const TIER_NAMES: Record<Tier, string> = { 1: 'Starter', 2: 'Pro', 3: 'Elite' };
export const TIER_COLORS: Record<Tier, [string, string]> = {
  1: ['#00D4FF', '#0A8FB8'],
  2: ['#7A00FF', '#E62BD9'],
  3: ['#FF8A00', '#E62BD9'],
};

export type Package = { id: string; tier: Tier; name: string; price: number; days: number; features: string[] };

/** Same rows as the seeded `subscription_packages` (party_type = affiliate). */
export const PACKAGES: Package[] = [
  {
    id: 'a-starter',
    tier: 1,
    name: 'Starter',
    price: 0,
    days: 90,
    features: ['توليد لينكات', 'لوحة أرباح أساسية', 'متابعة العمولات', 'أدوات مشاركة أساسية'],
  },
  {
    id: 'a-pro',
    tier: 2,
    name: 'Pro',
    price: 249,
    days: 90,
    features: ['كل مميزات ستارتر', 'تحليلات متقدمة', 'تقارير أداء المنتجات', 'أدوات ترويج إضافية'],
  },
  {
    id: 'a-elite',
    tier: 3,
    name: 'Elite',
    price: 499,
    days: 90,
    features: ['كل مميزات برو', 'تحليلات الحملات المتقدمة', 'تقارير مفصّلة', 'أدوات تسويق مميزة'],
  },
];

export const FEATURES: [string, Tier][] = [
  ['توليد لينكات أفلييت', 1],
  ['لوحة أرباح أساسية', 1],
  ['متابعة العمولات وسجلها', 1],
  ['أدوات مشاركة أساسية (واتساب، فيسبوك، تيليجرام)', 1],
  ['تحليلات متقدمة (رسم الأرباح، التحويل)', 2],
  ['تقارير أداء المنتجات', 2],
  ['أدوات ترويج إضافية (كابشن جاهز وصور)', 2],
  ['تحليلات الحملات وقنوات المشاركة', 3],
  ['تقارير مفصّلة قابلة للتصدير', 3],
  ['أدوات تسويق مميزة (قوالب ستوري وبوستات)', 3],
];

export const PAY_METHODS: Record<string, string> = {
  card: 'كارت بنكي',
  vf: 'محفظة موبايل',
  ip: 'إنستاباي',
  fawry: 'فوري',
};

export type MembershipPayment = {
  id: string;
  kind: 'new' | 'renewal' | 'upgrade';
  pkg: string;
  amount: number;
  method: string;
  date: Date;
  status: 'paid' | 'refunded';
};

export type MembershipEvent = { date: Date; what: string; pkg: string; amount: number };

export type Membership = {
  tier: Tier;
  name: string;
  price: number;
  days: number;
  start: Date;
  /** Null on Starter, which has no end. */
  end: Date | null;
  daysLeft: number;
  used: number;
  state: MembershipState;
  linkMode: LinkMode;
  graceUntil: Date | null;
  autoRenew: boolean;
  scheduled: Tier | null;
  /** On the free Starter package. */
  free: boolean;
  /** The paid package that ended, shown once the seller is back on Starter. */
  lapsed: { name: string; end: Date; recent: boolean } | null;
  payments: MembershipPayment[];
  history: MembershipEvent[];
};

const DAY_MS = 864e5;

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

type SubRow = {
  code?: string;
  packageId: string;
  tier: number;
  package: string;
  price: number | string;
  days: number;
  startsAt: string;
  endsAt: string;
  status?: string;
  history: { d: string; what: string; pkg: string; amount: number | string }[] | null;
};

type MembershipRow = {
  current: SubRow | null;
  last: SubRow | null;
  payments: {
    invoice: string;
    kind: string;
    package: string;
    amount: number | string;
    method: string;
    status: string;
    paidAt: string;
  }[];
};

const asDate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};
const asTier = (n: number): Tier => (n >= 3 ? 3 : n === 2 ? 2 : 1);

export function buildMembership(row: MembershipRow | null, joinedAt: Date, today = startOfToday()): Membership {
  const cur = row?.current ?? null;
  const payments: MembershipPayment[] = (row?.payments ?? []).map((p) => ({
    id: p.invoice,
    kind: p.kind === 'renewal' ? 'renewal' : p.kind === 'upgrade' ? 'upgrade' : 'new',
    pkg: p.package,
    amount: Number(p.amount),
    method: p.method,
    date: asDate(p.paidAt),
    status: p.status === 'refunded' ? 'refunded' : 'paid',
  }));
  const history: MembershipEvent[] = ((cur ?? row?.last)?.history ?? []).map((h) => ({
    date: asDate(h.d),
    what: h.what,
    pkg: h.pkg,
    amount: Number(h.amount),
  }));

  if (!cur) {
    const starter = PACKAGES[0];
    return {
      tier: 1,
      name: starter.name,
      price: 0,
      days: starter.days,
      start: joinedAt,
      end: null,
      daysLeft: Infinity,
      used: 0,
      state: 'active',
      linkMode: 'active',
      graceUntil: null,
      autoRenew: false,
      scheduled: null,
      free: true,
      lapsed: row?.last
        ? {
            name: row.last.package,
            end: asDate(row.last.endsAt),
            recent: today.getTime() - asDate(row.last.endsAt).getTime() < 14 * DAY_MS,
          }
        : null,
      payments,
      history,
    };
  }

  const start = asDate(cur.startsAt);
  const end = asDate(cur.endsAt);
  const days = cur.days || 90;
  const daysLeft = Math.round((end.getTime() - today.getTime()) / DAY_MS);
  return {
    tier: asTier(cur.tier),
    name: cur.package,
    price: Number(cur.price),
    days,
    start,
    end,
    daysLeft,
    used: Math.min(days, Math.max(0, days - daysLeft)),
    state: daysLeft <= 14 ? 'expiring' : 'active',
    linkMode: 'active',
    graceUntil: null,
    autoRenew: false,
    scheduled: null,
    free: false,
    lapsed: null,
    payments,
    history,
  };
}

/** Tier whose tools are unlocked right now. */
export function activeTier(m: Membership): Tier | 0 {
  return m.tier;
}

export function packageByTier(tier: Tier) {
  return PACKAGES.find((p) => p.tier === tier) ?? PACKAGES[1];
}

export function useMembershipQuery() {
  const code = useSellerKey();
  return useQuery({
    queryKey: ['seller', code, 'membership'],
    enabled: !!code,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('my_affiliate_membership');
      if (error) throw error;
      return data as MembershipRow;
    },
  });
}

export function useMembership() {
  const q = useMembershipQuery();
  const joinedAt = useSellerStore((s) => s.profile?.joinedAt ?? null);
  return useMemo(
    () => buildMembership(q.data ?? null, joinedAt ? new Date(joinedAt) : startOfToday()),
    [q.data, joinedAt],
  );
}

/** Upgrade price = price difference × remaining days / period (same as the server). */
export function prorate(m: Membership, to: Package) {
  if (m.free) return to.price;
  return Math.max(0, Math.round(((to.price - m.price) * Math.max(0, m.daysLeft)) / m.days));
}

export type CheckoutMode = 'new' | 'renew' | 'upgrade';

/** What the server will charge: a full period, or the prorated difference for an upgrade. */
export function checkoutQuote(m: Membership, mode: CheckoutMode, pkg: Package) {
  const total = mode === 'upgrade' ? prorate(m, pkg) : pkg.price;
  return { base: total, discount: 0, total };
}

/** From Starter every paid package is a new subscription; from a paid one, higher is an upgrade. */
export function modeFor(m: Membership, pkg: Package): CheckoutMode | null {
  if (pkg.price <= 0) return null;
  if (m.free) return 'new';
  if (pkg.tier === m.tier) return 'renew';
  return pkg.tier > m.tier ? 'upgrade' : null;
}

const CHECKOUT_ERRORS: Record<string, string> = {
  affiliate_not_active: 'حسابك لسه بيتراجع أو متوقف، فمش هتقدر تشترك دلوقتي.',
  already_subscribed: 'عندك باقة شغّالة. جدّدها أو رقّيها بدل اشتراك جديد.',
  no_subscription: 'مفيش باقة شغّالة تترقّى منها. اشترك في الباقة على طول.',
  invalid_package: 'الباقة دي مش متاحة للخطوة دي.',
  starter_is_free: 'Starter مجانية، مش محتاجة دفع.',
  invalid_method: 'اختار محفظة موبايل أو إنستاباي.',
};

export class MembershipError extends Error {}

export type MembershipCharge = {
  invoice: string;
  packageName: string;
  amount: number;
  endsAt: string;
};

/** Subscribe, renew or upgrade through affiliate_checkout. */
export async function checkoutMembership(
  mode: CheckoutMode,
  pkg: Package,
  method: 'vf' | 'ip',
): Promise<MembershipCharge> {
  const { data, error } = await supabase.rpc('affiliate_checkout', {
    p_package: pkg.id,
    p_mode: mode,
    p_method: method,
  });
  if (error) {
    if (__DEV__) console.warn('[affiliate_checkout]', error.message);
    throw new MembershipError(CHECKOUT_ERRORS[error.message] ?? 'ما قدرناش نكمّل الدفع، جرّب تاني.');
  }
  const row = (Array.isArray(data) ? data[0] : data) as {
    invoice_code: string;
    package_name: string;
    amount_egp: number | string;
    ends_at: string;
  };
  void queryClient.invalidateQueries({ queryKey: ['seller'] });
  void loadSellerProfile();
  return {
    invoice: row.invoice_code,
    packageName: row.package_name,
    amount: Number(row.amount_egp),
    endsAt: row.ends_at,
  };
}
