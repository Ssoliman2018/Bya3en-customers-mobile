import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

import { SectionHeader } from './SectionHeader';

const BRANDS: { name: string; italic?: boolean }[] = [
  { name: 'Samsung' },
  { name: 'Anker' },
  { name: 'JBL' },
  { name: 'Tornado', italic: true },
  { name: 'Zahran' },
  { name: 'Cottonil', italic: true },
  { name: 'Eva' },
  { name: 'Xiaomi' },
];

type Props = {
  onPressBrand?: (brand: string) => void;
};

export function BrandGrid({ onPressBrand }: Props) {
  return (
    <View style={styles.section}>
      <SectionHeader title="ماركات بتحبها" />
      <View style={styles.grid}>
        {BRANDS.map((b) => (
          <Pressable
            key={b.name}
            accessibilityRole="button"
            accessibilityLabel={b.name}
            onPress={() => onPressBrand?.(b.name)}
            style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
            <Text style={[styles.text, b.italic && styles.italic]} numberOfLines={1}>
              {b.name.toUpperCase()}
            </Text>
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
    flexWrap: 'wrap',
    gap: 8,
  },
  tile: {
    flexBasis: '22%',
    flexGrow: 1,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface200,
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  text: {
    fontFamily: fonts.latinExtrabold,
    fontSize: 13,
    letterSpacing: 0.26,
    color: colors.ink,
  },
  italic: {
    fontFamily: fonts.latinExtraboldItalic,
  },
});
