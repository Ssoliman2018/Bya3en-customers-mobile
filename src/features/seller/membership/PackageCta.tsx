import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import type { Membership, Package } from '@/features/seller/membership/model';
import { SD } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

export type CtaHandlers = {
  onBuy: (p: Package, mode: 'new' | 'upgrade') => void;
  onDowngrade: (p: Package) => void;
};

type Props = CtaHandlers & { pkg: Package; membership: Membership; compact?: boolean };

/** Prototype `cta()` in Mpk: current / upgrade / downgrade-at-renewal / subscribe. */
export function PackageCta({ pkg: p, membership: m, compact, onBuy }: Props) {
  const info = (text: string, short: string, icon: 'check' | 'clock' = 'clock') => (
    <View style={[styles.cur, compact && styles.compact]}>
      <Icon name={icon} size={16} color={icon === 'check' ? '#62E39F' : SD.earn} strokeWidth={2.2} />
      <Text style={[styles.curText, icon === 'clock' && { color: SD.earn }, compact && styles.compactText]}>
        {compact ? short : text}
      </Text>
    </View>
  );

  if (m.tier === p.tier) return info('باقتك الحالية', 'باقتك', 'check');
  // Starter is where every paid package ends; a lower paid one can be bought once the current one ends.
  if (p.price <= 0) return info('بترجع لها لوحدك لما باقتك تخلص', 'مجانية');
  if (!m.free && p.tier < m.tier) return info(`متاحة بعد ما ${m.name} تخلص`, 'بعدين');

  const upgrade = !m.free && p.tier > m.tier;
  return (
    <Pressable
      onPress={() => onBuy(p, upgrade ? 'upgrade' : 'new')}
      style={({ pressed }) => [styles.btn, styles.earn, compact && styles.compact, pressed && styles.pressed]}>
      {compact ? null : <Icon name={upgrade ? 'trend' : 'crown'} size={16} color={colors.navy} strokeWidth={2} />}
      <Text style={[styles.btnText, { color: colors.navy }, compact && styles.compactText]}>
        {upgrade ? (compact ? 'رقّي' : 'رقّي دلوقتي · ادفع الفرق') : 'اشترك'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 48,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 6,
    borderRadius: 14,
  },
  earn: {
    backgroundColor: colors.orange,
  },
  secondary: {
    backgroundColor: SD.violetSoft,
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  cur: {
    height: 44,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    backgroundColor: SD.surface3,
  },
  curText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 18,
    color: '#62E39F',
  },
  compact: {
    height: 40,
    gap: 4,
    paddingHorizontal: 4,
    borderRadius: 12,
  },
  compactText: {
    fontSize: 12,
  },
});
