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
export function PackageCta({ pkg: p, membership: m, compact, onBuy, onDowngrade }: Props) {
  const live = m.state !== 'expired';

  if (live && m.tier === p.tier)
    return (
      <View style={[styles.cur, compact && styles.compact]}>
        <Icon name="check" size={16} color="#62E39F" strokeWidth={2.4} />
        <Text style={[styles.curText, compact && styles.compactText]}>{compact ? 'باقتك' : 'باقتك الحالية'}</Text>
      </View>
    );

  if (live && m.scheduled === p.tier)
    return (
      <View style={[styles.cur, compact && styles.compact]}>
        <Icon name="clock" size={16} color={SD.earn} strokeWidth={2} />
        <Text style={[styles.curText, { color: SD.earn }, compact && styles.compactText]}>
          {compact ? 'عند التجديد' : 'هتتحوّل لها عند التجديد'}
        </Text>
      </View>
    );

  if (live && p.price > m.price)
    return (
      <Pressable
        onPress={() => onBuy(p, 'upgrade')}
        style={({ pressed }) => [styles.btn, styles.earn, compact && styles.compact, pressed && styles.pressed]}>
        {compact ? null : <Icon name="trend" size={16} color={colors.navy} strokeWidth={2} />}
        <Text style={[styles.btnText, { color: colors.navy }, compact && styles.compactText]}>
          {compact ? 'رقّي' : 'رقّي دلوقتي · ادفع الفرق'}
        </Text>
      </Pressable>
    );

  if (live && p.price < m.price)
    return (
      <Pressable
        onPress={() => onDowngrade(p)}
        style={({ pressed }) => [styles.btn, styles.secondary, compact && styles.compact, pressed && styles.pressed]}>
        <Text style={[styles.btnText, { color: SD.accent }, compact && styles.compactText]}>
          {compact ? 'خفّض' : 'خفّض عند التجديد'}
        </Text>
      </Pressable>
    );

  return (
    <Pressable
      onPress={() => onBuy(p, 'new')}
      style={({ pressed }) => [styles.btn, styles.earn, compact && styles.compact, pressed && styles.pressed]}>
      {compact ? null : <Icon name="crown" size={16} color={colors.navy} strokeWidth={2} />}
      <Text style={[styles.btnText, { color: colors.navy }, compact && styles.compactText]}>اشترك</Text>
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
