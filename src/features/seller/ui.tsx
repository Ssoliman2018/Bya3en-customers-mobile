import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { DashedBox } from '@/components/ui/DashedBox';
import { Icon, type IconName } from '@/components/ui/Icon';
import { type CommissionStatus, dshort } from '@/features/seller/ledger';
import { useMembership } from '@/features/seller/membership/model';
import { colors, fonts } from '@/theme';

/** Prototype `.view.dark` tokens (css/seller.css). */
export const SD = {
  bg: '#0B0F2E',
  surface: '#151A45',
  surface3: '#1F2557',
  ink: '#F4F2FF',
  muted: '#A7AACB',
  soft: '#C9CBE3',
  label: '#E4E3F5',
  accent: '#C09BFF',
  earn: '#FFB04D',
  border: '#2B3270',
  borderStrong: '#666EB0',
  violetSoft: '#24165A',
  tabBar: '#10143A',
} as const;

export const STATUS: Record<CommissionStatus, { label: string; icon: IconName; fg: string; bg: string }> = {
  pending: { label: 'معلّقة', icon: 'clock', fg: '#FFC266', bg: '#3A2810' },
  confirmed: { label: 'مؤكّدة', icon: 'check', fg: '#7FDBFF', bg: '#0D2B44' },
  available: { label: 'متاحة للسحب', icon: 'wallet', fg: '#62E39F', bg: '#0E3222' },
  withdrawn: { label: 'اتسحبت', icon: 'out', fg: '#C8B6FF', bg: '#2A2252' },
  cancelled: { label: 'ملغيّة', icon: 'x', fg: '#FF8F86', bg: '#3D1715' },
};

export function StatusBadge({ status }: { status: CommissionStatus }) {
  const s = STATUS[status];
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Icon name={s.icon} size={13} color={s.fg} strokeWidth={2} />
      <Text style={[styles.badgeText, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}

export function SimTag({ text = 'بيانات تجريبية · مفيش فلوس حقيقية' }: { text?: string }) {
  return (
    <DashedBox color={SD.borderStrong} radius={999} strokeWidth={1} dash="3 3" style={styles.sim}>
      <Text style={styles.simTag}>PROTOTYPE</Text>
      <Text style={styles.simText}>{text}</Text>
    </DashedBox>
  );
}

/** Prototype `mchip()`: current tier and how long it has left; opens عضويتي. */
export function MembershipChip({ onPress }: { onPress: () => void }) {
  const m = useMembership();
  const label = m.free
    ? 'مجانية'
    : m.state === 'expired'
      ? 'منتهية'
      : m.state === 'expiring'
        ? `باقي ${m.daysLeft} يوم`
        : m.end
          ? `لحد ${dshort(m.end)}`
          : '';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.mchip,
        m.state === 'expired' && styles.mchipExpired,
        m.state === 'expiring' && styles.mchipExpiring,
        pressed && styles.pressed,
      ]}>
      <Icon name="crown" size={15} color={m.state === 'expired' ? '#FF8F86' : SD.earn} strokeWidth={2} />
      <Text style={styles.mchipTier}>{m.name}</Text>
      <Text style={styles.mchipText}>{label}</Text>
      <Icon name="fwd" size={15} color={SD.muted} strokeWidth={2} />
    </Pressable>
  );
}

/** Seller-side `.mode` switch: بيع is active, تسوّق goes back to the shopper tabs. */
export function ModeSwitch({ onShop }: { onShop: () => void }) {
  return (
    <View style={styles.mode} accessibilityRole="tablist">
      <Pressable
        onPress={onShop}
        accessibilityRole="tab"
        accessibilityState={{ selected: false }}
        style={styles.modeBtn}>
        <Text style={styles.modeText}>تسوّق</Text>
      </Pressable>
      <View accessibilityRole="tab" accessibilityState={{ selected: true }} style={[styles.modeBtn, styles.modeOn]}>
        <Text style={[styles.modeText, styles.modeTextOn]}>بيع</Text>
      </View>
    </View>
  );
}

type AccordionProps = {
  icon: IconName;
  title: string;
  summary: ReactNode;
  children: ReactNode;
};

/** Prototype `details.xp` — collapsed by default. */
export function Accordion({ icon, title, summary, children }: AccordionProps) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.xp}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.xpHead}>
        <View style={styles.xi}>
          <Icon name={icon} size={18} color={SD.accent} strokeWidth={2} />
        </View>
        <View style={styles.xt}>
          <Text style={styles.xtTitle}>{title}</Text>
          <Text style={styles.xtSub}>{summary}</Text>
        </View>
        <View style={open && styles.chevOpen}>
          <Icon name="down" size={20} color={SD.muted} strokeWidth={2} />
        </View>
      </Pressable>
      {open ? (
        <Animated.View entering={FadeIn.duration(200)} style={styles.xb}>
          {children}
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Amount with the small "EGP" unit on its left, as in the prototype's `.v small`. */
export function Money({
  value,
  size,
  unitSize,
  color = SD.ink,
  hidden,
}: {
  value: number;
  size: number;
  unitSize: number;
  color?: string;
  hidden?: boolean;
}) {
  return (
    <View style={styles.money}>
      <Text style={[styles.moneyValue, { fontSize: size, lineHeight: size * 1.25, color }]}>
        {hidden ? '•••••' : Math.round(value).toLocaleString('en-US')}
      </Text>
      <Text style={[styles.moneyUnit, { fontSize: unitSize }]}>EGP</Text>
    </View>
  );
}

export const sellerText = StyleSheet.create({
  rtl: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  num: {
    fontFamily: fonts.latinBold,
  },
});

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.85,
  },
  mode: {
    flexDirection: 'row-reverse',
    padding: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  modeBtn: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  modeOn: {
    backgroundColor: colors.orange,
  },
  modeText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 20,
    color: SD.soft,
  },
  modeTextOn: {
    color: colors.navy,
  },
  badge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
    paddingLeft: 10,
    paddingRight: 8,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 18,
  },
  sim: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  simTag: {
    fontFamily: fonts.latinBold,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.6,
    color: SD.earn,
  },
  simText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 16,
    color: SD.muted,
  },
  mchip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  mchipExpired: {
    borderColor: 'rgba(255,143,134,0.5)',
  },
  mchipExpiring: {
    borderColor: 'rgba(255,194,102,0.5)',
  },
  mchipTier: {
    fontFamily: fonts.latinBold,
    fontSize: 13,
    lineHeight: 18,
    color: SD.ink,
  },
  mchipText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  xp: {
    marginTop: 12,
    marginHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
    overflow: 'hidden',
  },
  xpHead: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  xi: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: SD.surface3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xt: {
    flex: 1,
  },
  xtTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: SD.ink,
    textAlign: 'right',
  },
  xtSub: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  chevOpen: {
    transform: [{ rotate: '180deg' }],
  },
  xb: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  money: {
    flexDirection: 'row-reverse',
    alignItems: 'baseline',
    gap: 6,
  },
  moneyValue: {
    fontFamily: fonts.latinBold,
  },
  moneyUnit: {
    fontFamily: fonts.latinSemibold,
    color: SD.muted,
  },
});
