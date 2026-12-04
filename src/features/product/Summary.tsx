import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { deliveryDate } from '@/lib/productCard';
import { colors, fonts, formatNumber } from '@/theme';

import type { ProductColor, ProductDetails, ProductSize } from './api';
import { shadowCard, status } from './tokens';

export const FREE_SHIPPING_MIN = 500;
export const SHIPPING_FEE = 45;

export function Stars({ rating, size = 15 }: { rating: number; size?: number }) {
  const full = Math.round(rating);
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon
          key={i}
          name="star"
          size={size}
          color={i <= full ? colors.orange : colors.surface300}
          fill={i <= full ? colors.orange : colors.surface300}
        />
      ))}
    </View>
  );
}

export function TitleBlock({
  p,
  onBrand,
  onReviews,
}: {
  p: ProductDetails;
  onBrand: () => void;
  onReviews: () => void;
}) {
  return (
    <View>
      <View style={styles.brandRow}>
        {p.brand ? (
          <Pressable accessibilityRole="link" onPress={onBrand} hitSlop={6} style={styles.brandLink}>
            <Text style={styles.brand}>{p.brand}</Text>
            <Icon name="fwd" size={16} color={colors.accentText} strokeWidth={2.2} />
          </Pressable>
        ) : (
          <View />
        )}
        <View style={styles.badge}>
          <Icon name="verified" size={13} color={status.okFg} />
          <Text style={styles.badgeText}>{p.badgeAr ?? 'أصلي ومضمون'}</Text>
        </View>
      </View>

      <Text style={styles.name} accessibilityRole="header">
        {p.nameAr}
      </Text>

      {p.rating ? (
        <View style={styles.rate}>
          <Stars rating={p.rating} />
          <Text style={styles.rateNum}>{p.rating.toFixed(1)}</Text>
          <Pressable onPress={onReviews} hitSlop={6} accessibilityRole="link">
            <Text style={styles.rateLink}>
              <Text style={styles.latinBold}>{formatNumber(p.reviewsCount)}</Text> تقييم
            </Text>
          </Pressable>
          {p.soldCount ? (
            <>
              <Text style={styles.rateMuted}>·</Text>
              <Text style={styles.rateMuted}>
                اتباع أكتر من <Text style={styles.latin}>{formatNumber(p.soldCount)}</Text>
              </Text>
            </>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export function PriceCard({ price, old, discount }: { price: number; old: number | null; discount: number }) {
  return (
    <View style={styles.priceCard}>
      <View style={styles.priceRow}>
        <Text style={styles.now}>
          {formatNumber(price)} <Text style={styles.nowUnit}>EGP</Text>
        </Text>
        {old ? (
          <>
            <Text style={styles.old}>{formatNumber(old)}</Text>
            <View style={styles.save}>
              <Text style={styles.saveText}>
                وفّر <Text style={styles.latinBold}>{formatNumber(old - price)}</Text> جنيه
              </Text>
            </View>
          </>
        ) : null}
      </View>
      <Text style={styles.vat}>
        السعر شامل الضريبة
        {discount > 0 ? (
          <>
            {' · '}خصم <Text style={styles.latin}>{discount}%</Text>
          </>
        ) : null}
      </Text>
      {price >= 1000 ? (
        <View style={styles.inst}>
          <Icon name="card" size={20} color={colors.accentText} />
          <Text style={styles.instText}>
            قسّطها على <Text style={styles.latin}>12</Text> شهر بـ{' '}
            <Text style={styles.instStrong}>{formatNumber(Math.ceil(price / 12))} EGP</Text> في الشهر من غير فوايد
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export function CommissionPanel({
  price,
  rate,
  projection,
  onProjection,
  promoters,
  conversion,
}: {
  price: number;
  rate: number;
  projection: number;
  onProjection: (n: number) => void;
  promoters: number;
  conversion: number;
}) {
  const earn = Math.round((price * rate) / 100);
  const step = (d: number) => {
    Haptics.selectionAsync();
    onProjection(Math.max(5, Math.min(100, projection + d)));
  };
  return (
    <View style={styles.cpanel} accessibilityLabel="عمولتك">
      <View style={styles.cpHd}>
        <View style={styles.cpTitle}>
          <Icon name="coins" size={18} color={colors.earnText} />
          <Text style={styles.cpTitleText}>عمولتك على المنتج ده</Text>
        </View>
        <Text style={styles.cpPill}>وضع البيّاع</Text>
      </View>
      <View style={styles.cpLn}>
        <Text style={styles.cpLnLabel}>سعر البيع للعميل</Text>
        <Text style={styles.cpLnValue}>{formatNumber(price)} EGP</Text>
      </View>
      <View style={styles.cpLn}>
        <Text style={styles.cpLnLabel}>نسبة العمولة</Text>
        <Text style={styles.cpLnValue}>{rate}%</Text>
      </View>
      <View style={styles.meter}>
        <View style={[styles.meterFill, { width: `${Math.min(100, Math.max(4, rate * 4))}%` }]} />
      </View>
      <View style={styles.you}>
        <Text style={styles.youLabel}>أرباحك المتوقعة من كل بيعة</Text>
        <Text style={styles.youValue}>{formatNumber(earn)} EGP</Text>
      </View>
      <View style={styles.proj}>
        <Text style={styles.projText}>لو بعت</Text>
        <View style={styles.stepper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="أكتر"
            onPress={() => step(5)}
            style={styles.stepBtn}>
            <Icon name="plus" size={16} color={colors.ink} />
          </Pressable>
          <Text style={styles.stepNum}>{projection}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="أقل"
            onPress={() => step(-5)}
            style={styles.stepBtn}>
            <Icon name="minus" size={16} color={colors.ink} />
          </Pressable>
        </View>
        <Text style={styles.projText}>
          قطعة = <Text style={styles.projStrong}>{formatNumber(earn * projection)} EGP</Text>
        </Text>
      </View>
      <View style={styles.cpStats}>
        <Stat label="بيّاعين بيروّجوه" value={String(promoters)} />
        <Stat label="معدل التحويل" value={`${conversion.toFixed(1)}%`} />
        <Stat label="العمولة المتاحة" value={rate >= 10 ? 'عالية' : 'عادية'} arabic />
      </View>
      <Text style={styles.cpNote}>
        العمولة بتبقى متاحة للسحب بعد <Text style={styles.latin}>14</Text> يوم من التسليم لو الطلب متلغاش أو اترجع أو
        عليه نزاع. قواعد مؤقتة للنموذج التجريبي وقابلة للتعديل من الإدارة.
      </Text>
    </View>
  );
}

export function Stat({ label, value, arabic }: { label: string; value: string; arabic?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, arabic && styles.statValueAr]}>{value}</Text>
    </View>
  );
}

export function ColorOptions({
  options,
  value,
  onChange,
}: {
  options: ProductColor[];
  value: number;
  onChange: (i: number) => void;
}) {
  if (!options.length) return null;
  return (
    <View style={styles.opt}>
      <Text style={styles.optTitle}>
        اللون: <Text style={styles.optValue}>{options[value]?.nameAr}</Text>
      </Text>
      <View style={styles.swatches}>
        {options.map((c, i) => (
          <Pressable
            key={c.hex + i}
            accessibilityRole="radio"
            accessibilityLabel={c.nameAr}
            accessibilityState={{ checked: i === value }}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(i);
            }}
            style={[styles.swt, i === value && styles.swtOn]}>
            <View style={[styles.swtFill, { backgroundColor: c.hex }]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function SizeOptions({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: ProductSize[];
  value: number;
  onChange: (i: number) => void;
}) {
  if (!options.length) return null;
  return (
    <View style={styles.opt}>
      <Text style={styles.optTitle}>
        {title}: <Text style={styles.optValue}>{options[value]?.label}</Text>
      </Text>
      <View style={styles.sizes}>
        {options.map((s, i) => {
          const on = i === value;
          return (
            <Pressable
              key={s.label}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => {
                Haptics.selectionAsync();
                onChange(i);
              }}
              style={[styles.size, on && styles.sizeOn]}>
              <Text style={[styles.sizeText, /^[A-Z0-9]+$/.test(s.label) && styles.latinSemi, on && styles.sizeTextOn]}>
                {s.label}
              </Text>
              {s.priceDelta ? (
                <Text style={styles.sizeDelta}>
                  {s.priceDelta > 0 ? '+' : '−'}
                  {formatNumber(Math.abs(s.priceDelta))}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function DeliveryHero({ fast, free }: { fast: boolean; free: boolean }) {
  const d = deliveryDate(fast);
  return (
    <View style={styles.dlHero}>
      <Icon name="truck" size={24} color={status.okFg} />
      <View style={styles.dlBody}>
        <Text style={styles.dlTitle}>
          هيوصلك {d.day} <Text style={styles.latinBold}>{d.date}</Text> {d.month}
        </Text>
        <Text style={styles.dlText}>
          {free ? (
            'توصيل مجاني'
          ) : (
            <>
              توصيل <Text style={styles.latin}>{SHIPPING_FEE} EGP</Text>
            </>
          )}{' '}
          لـ مدينة نصر، القاهرة · اطلب خلال <Text style={styles.latin}>4</Text> ساعات
        </Text>
      </View>
    </View>
  );
}

const rtl = { textAlign: 'right', writingDirection: 'rtl' } as const;

const styles = StyleSheet.create({
  latin: { fontFamily: fonts.latinMedium },
  latinSemi: { fontFamily: fonts.latinSemibold },
  latinBold: { fontFamily: fonts.latinBold },
  stars: { flexDirection: 'row-reverse', gap: 1 },
  brandRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandLink: { flexDirection: 'row-reverse', alignItems: 'center', gap: 2 },
  brand: {
    fontFamily: fonts.latinBold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.accentText,
  },
  badge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: status.okBg,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 18,
    color: status.okFg,
  },
  name: {
    marginTop: 4,
    marginBottom: 6,
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 30,
    color: colors.ink,
    ...rtl,
  },
  rate: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  rateNum: {
    fontFamily: fonts.latinBold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
  },
  rateLink: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.accentText,
  },
  rateMuted: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: colors.inkMuted,
    writingDirection: 'rtl',
  },
  priceCard: {
    marginTop: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface200,
    boxShadow: shadowCard,
  },
  priceRow: {
    flexDirection: 'row-reverse',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 10,
  },
  now: {
    fontFamily: fonts.latinBold,
    fontSize: 28,
    lineHeight: 36,
    color: colors.ink,
    writingDirection: 'ltr',
  },
  nowUnit: { fontSize: 14, color: colors.inkMuted },
  old: {
    fontFamily: fonts.latinMedium,
    fontSize: 15,
    lineHeight: 20,
    color: colors.inkMuted,
    textDecorationLine: 'line-through',
  },
  save: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: status.badBg,
  },
  saveText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 18,
    color: status.badFg,
    writingDirection: 'rtl',
  },
  vat: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkMuted,
    ...rtl,
  },
  inst: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderStyle: 'dashed',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  instText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
    ...rtl,
  },
  instStrong: { fontFamily: fonts.latinBold },
  cpanel: {
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface200,
    boxShadow: `0 0 0 1.5px ${colors.orange}, ${shadowCard}`,
  },
  cpHd: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cpTitle: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  cpTitleText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  cpPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.orange,
    color: colors.inkOnOrange,
    fontFamily: fonts.bold,
    fontSize: 10,
    lineHeight: 16,
  },
  cpLn: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  cpLnLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  cpLnValue: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  meter: {
    height: 8,
    marginTop: 6,
    marginBottom: 10,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.surface300,
  },
  meterFill: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    borderRadius: 999,
    backgroundColor: colors.orange,
  },
  you: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.orangeSoft,
  },
  youLabel: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    ...rtl,
  },
  youValue: {
    fontFamily: fonts.latinBold,
    fontSize: 24,
    lineHeight: 30,
    color: colors.earnText,
  },
  proj: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  projText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkMuted,
    writingDirection: 'rtl',
  },
  projStrong: { fontFamily: fonts.latinBold, color: colors.ink },
  stepper: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: {
    minWidth: 24,
    textAlign: 'center',
    fontFamily: fonts.latinBold,
    fontSize: 14,
    color: colors.ink,
  },
  cpStats: { flexDirection: 'row-reverse', gap: 6, marginTop: 12 },
  stat: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: colors.surface100,
    alignItems: 'center',
  },
  statLabel: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    color: colors.inkMuted,
    textAlign: 'center',
  },
  statValue: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  statValueAr: { fontFamily: fonts.bold },
  cpNote: {
    marginTop: 10,
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 18,
    color: colors.inkMuted,
    ...rtl,
  },
  opt: { marginTop: 18 },
  optTitle: {
    marginBottom: 8,
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    ...rtl,
  },
  optValue: { fontFamily: fonts.medium, color: colors.inkMuted },
  swatches: { flexDirection: 'row-reverse', gap: 10 },
  swt: {
    width: 40,
    height: 40,
    borderRadius: 20,
    padding: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  swtOn: { borderColor: colors.violet },
  swtFill: {
    flex: 1,
    borderRadius: 999,
    boxShadow: 'inset 0 0 0 1px rgba(11,15,46,0.15)',
  },
  sizes: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  size: {
    minWidth: 56,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeOn: {
    borderWidth: 2,
    borderColor: colors.violet,
    backgroundColor: colors.violetSoft,
  },
  sizeText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
  },
  sizeTextOn: { color: colors.accentText },
  sizeDelta: {
    fontFamily: fonts.latinMedium,
    fontSize: 10,
    lineHeight: 14,
    color: colors.inkMuted,
  },
  dlHero: {
    marginTop: 16,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: status.okBg,
  },
  dlBody: { flex: 1 },
  dlTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    ...rtl,
  },
  dlText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    color: status.okFg,
    ...rtl,
  },
});
