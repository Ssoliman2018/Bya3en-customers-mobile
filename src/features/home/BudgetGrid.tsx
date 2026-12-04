import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

import { SectionHeader } from './SectionHeader';

export type PriceRange = { min: number; max: number | null };

const RANGES: { lead: string; amount: string; range: PriceRange }[] = [
  { lead: 'أقل من', amount: '500', range: { min: 0, max: 500 } },
  { lead: 'من 500 لـ', amount: '2,000', range: { min: 500, max: 2000 } },
  { lead: 'من 2,000 لـ', amount: '10,000', range: { min: 2000, max: 10000 } },
  { lead: 'أكتر من', amount: '10,000', range: { min: 10000, max: null } },
];

type Props = {
  onPressRange?: (range: PriceRange) => void;
};

export function BudgetGrid({ onPressRange }: Props) {
  return (
    <View style={styles.section}>
      <SectionHeader title="تسوّق على قد ميزانيتك" />
      <View style={styles.grid}>
        {RANGES.map((r, i) => (
          <Pressable
            key={r.lead + r.amount}
            accessibilityRole="button"
            accessibilityLabel={`${r.lead} ${r.amount} جنيه`}
            onPress={() => onPressRange?.(r.range)}
            style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
            <Text style={styles.lead} numberOfLines={1}>
              {r.lead}
            </Text>
            <Text style={[styles.amount, i === 0 && styles.amountAccent]}>{r.amount}</Text>
            <Text style={styles.lead}>EGP</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  grid: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  tile: {
    flex: 1,
    minHeight: 36,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: colors.surface200,
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  lead: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    lineHeight: 16,
    color: colors.inkMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  amount: {
    fontFamily: fonts.latinBold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  amountAccent: {
    color: colors.accentText,
  },
});
