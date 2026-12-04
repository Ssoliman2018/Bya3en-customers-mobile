import { useMemo } from 'react';

import { addDays } from '@/features/seller/demo';
import { type MembershipCharge, type MembershipTest, useMembershipStore } from '@/store/membership';

/**
 * Demo affiliate membership — mirrors the seeded `a-pro` package (249 EGP / 90 days) and the prototype's
 * AHMED24 subscription (started 69 days ago, upgraded from Starter last cycle). The real `subscriptions`
 * table is admin-only (RLS: authenticated), so the seller app can't read it with the anon key yet.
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
    price: 99,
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
  vf: 'فودافون كاش',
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
  end: Date;
  daysLeft: number;
  used: number;
  state: MembershipState;
  linkMode: LinkMode;
  graceUntil: Date;
  autoRenew: boolean;
  scheduled: Tier | null;
  payments: MembershipPayment[];
  history: MembershipEvent[];
};

const DAY_MS = 864e5;
const START_OFFSET = -69;
const DAYS = 90;

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

const TEST_END: Record<Exclude<MembershipTest, null>, number> = { soon: 5, grace: -2, exp: -10 };

type Overrides = { tier: Tier | null; period: { start: string; end: string } | null; charges: MembershipCharge[] };

export function buildMembership(
  today: Date,
  autoRenew: boolean,
  test: MembershipTest,
  scheduled: Tier | null,
  { tier: tierOverride, period, charges }: Overrides = { tier: null, period: null, charges: [] },
): Membership {
  const seedStart = addDays(today, START_OFFSET);
  const start = period ? new Date(period.start) : seedStart;
  const base = period ? new Date(period.end) : addDays(start, DAYS);
  const end = test ? addDays(today, TEST_END[test]) : base;
  const daysLeft = Math.round((end.getTime() - today.getTime()) / DAY_MS);
  const state: MembershipState = daysLeft < 0 ? 'expired' : daysLeft <= 14 ? 'expiring' : 'active';
  const firstSub = addDays(seedStart, -69);
  const upgrade = addDays(seedStart, -26);
  const pkg = packageByTier(tierOverride ?? 2);

  return {
    tier: pkg.tier,
    name: pkg.name,
    price: pkg.price,
    days: DAYS,
    start,
    end,
    daysLeft,
    used: Math.min(DAYS, Math.max(0, DAYS - daysLeft)),
    state,
    linkMode: state !== 'expired' ? 'active' : -daysLeft <= AFFILIATE_GRACE_DAYS ? 'grace' : 'paused',
    graceUntil: addDays(end, AFFILIATE_GRACE_DAYS),
    autoRenew,
    scheduled,
    payments: [
      ...charges.map((c): MembershipPayment => ({
        id: c.id,
        kind: c.kind,
        pkg: TIER_NAMES[c.tier],
        amount: c.amount,
        method: c.method,
        date: new Date(c.date),
        status: 'paid',
      })),
      { id: 'INV-2026-40220', kind: 'renewal', pkg: 'Pro', amount: 249, method: 'ip', date: seedStart, status: 'paid' },
      { id: 'INV-2026-38644', kind: 'upgrade', pkg: 'Pro', amount: 84, method: 'vf', date: upgrade, status: 'paid' },
      { id: 'INV-2026-38120', kind: 'new', pkg: 'Starter', amount: 99, method: 'vf', date: firstSub, status: 'paid' },
    ],
    history: [
      ...charges.map((c) => ({ date: new Date(c.date), what: c.what, pkg: TIER_NAMES[c.tier], amount: c.amount })),
      { date: seedStart, what: 'تجديد', pkg: 'Pro', amount: 249 },
      { date: upgrade, what: 'ترقية لـ Pro (فرق مقسوم على الأيام الباقية)', pkg: 'Pro', amount: 84 },
      { date: firstSub, what: 'اشتراك أول مرة', pkg: 'Starter', amount: 99 },
    ],
  };
}

/** Prototype `mtier()`: tier whose tools are unlocked right now (0 once the membership lapses). */
export function activeTier(m: Membership): Tier | 0 {
  return m.state === 'expired' ? 0 : m.tier;
}

export function packageByTier(tier: Tier) {
  return PACKAGES.find((p) => p.tier === tier) ?? PACKAGES[1];
}

export function useMembership() {
  const autoRenew = useMembershipStore((s) => s.autoRenew);
  const test = useMembershipStore((s) => s.test);
  const scheduled = useMembershipStore((s) => s.scheduled);
  const tier = useMembershipStore((s) => s.tier);
  const period = useMembershipStore((s) => s.period);
  const charges = useMembershipStore((s) => s.charges);
  return useMemo(
    () => buildMembership(startOfToday(), autoRenew, test, scheduled, { tier, period, charges }),
    [autoRenew, test, scheduled, tier, period, charges],
  );
}

/** Prototype `prorate()`: upgrade price = price difference × remaining days / period. */
export function prorate(m: Membership, to: Package) {
  return Math.max(0, Math.round(((to.price - m.price) * Math.max(0, m.daysLeft)) / m.days));
}

type Promo = {
  code: string;
  ar: string;
  pct: number;
  applies: 'merchant' | 'affiliate' | 'all';
  active: boolean;
  ends: Date;
};

/** Same codes as the prototype's `PROMOS` (admin → promo codes). */
const PROMOS: Promo[] = [
  {
    code: 'WHITEFRI',
    ar: 'الجمعة البيضاء للتجار',
    pct: 20,
    applies: 'merchant',
    active: true,
    ends: new Date(2026, 10, 30),
  },
  { code: 'BAYA3', ar: 'أول اشتراك بيّاع', pct: 10, applies: 'affiliate', active: true, ends: new Date(2026, 11, 31) },
  { code: 'RAMADAN26', ar: 'رمضان 2026', pct: 15, applies: 'all', active: false, ends: new Date(2026, 2, 30) },
];

export type PromoResult = { ok: true; promo: Promo } | { ok: false; why: string };

export function promoFor(code: string): PromoResult {
  const p = PROMOS.find((x) => x.code === code.trim().toUpperCase());
  if (!p) return { ok: false, why: 'الكود ده مش موجود' };
  if (!p.active || p.ends < startOfToday()) return { ok: false, why: 'الكود ده منتهي' };
  if (p.applies !== 'all' && p.applies !== 'affiliate') return { ok: false, why: 'الكود ده مش لنوع الاشتراك ده' };
  return { ok: true, promo: p };
}

export type CheckoutMode = 'new' | 'renew' | 'upgrade';

/** Package the checkout charges for: renewals keep the current tier (or the scheduled downgrade). */
export function checkoutQuote(m: Membership, mode: CheckoutMode, pkg: Package, promo: Promo | null) {
  const base = mode === 'upgrade' ? prorate(m, pkg) : pkg.price;
  const discount = promo && mode !== 'upgrade' ? Math.round((base * promo.pct) / 100) : 0;
  return { base, discount, total: base - discount };
}

/** Simulated `subscribe` / `renew` / `upgrade`: writes the new period + invoice to the membership store. */
export function payMembership(m: Membership, mode: CheckoutMode, pkg: Package, method: string, promo: Promo | null) {
  const today = startOfToday();
  const { total } = checkoutQuote(m, mode, pkg, promo);
  const { charges, applyCharge } = useMembershipStore.getState();
  const promoNote = promo ? ` (كود ${promo.code} -${promo.pct}%)` : '';
  let period = { start: m.start.toISOString(), end: m.end.toISOString() };
  let what = `ترقية من ${m.name} لـ ${pkg.name} (فرق الأيام الباقية)`;
  if (mode !== 'upgrade') {
    const from = mode === 'renew' && m.state !== 'expired' ? m.end : today;
    period = { start: from.toISOString(), end: addDays(from, pkg.days).toISOString() };
    what =
      mode === 'new'
        ? `اشتراك جديد بعد الانتهاء${promoNote}`
        : pkg.tier !== m.tier
          ? `تجديد مع تغيير الباقة لـ ${pkg.name}${promoNote}`
          : `تجديد${promoNote}`;
  }
  const charge: MembershipCharge = {
    id: `INV-2026-${40301 + charges.length}`,
    kind: mode === 'renew' ? 'renewal' : mode,
    tier: pkg.tier,
    amount: total,
    method,
    date: today.toISOString(),
    what,
  };
  applyCharge(charge, pkg.tier, period);
  return charge;
}
