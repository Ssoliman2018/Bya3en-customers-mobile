import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { colors, fonts, formatNumber } from '@/theme';

import type { TrendingProduct } from './api';
import { SectionHeader } from './SectionHeader';

const TRENDING_SEARCHES = ['ايرفراير', 'سامسونج A56', 'عبايات', 'سماعات', 'بن'];

const GROWTH_GREEN = '#0A6B37';

type Props = {
  products: TrendingProduct[];
  onPressSearch?: (term: string) => void;
  onPressProduct?: (product: TrendingProduct) => void;
};

export function TrendingSection({ products, onPressSearch, onPressProduct }: Props) {
  return (
    <View style={styles.section}>
      <SectionHeader title="الأكثر رواجاً" icon="trend" />

      <View style={styles.chips}>
        {TRENDING_SEARCHES.map((term) => (
          <Pressable
            key={term}
            accessibilityRole="button"
            accessibilityLabel={`ابحث عن ${term}`}
            onPress={() => onPressSearch?.(term)}
            style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}>
            <Icon name="search" size={16} color={colors.ink} />
            <Text style={styles.chipText}>{term}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.list}>
        {products.map((p, i) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityLabel={`${i + 1}، ${p.nameAr}، ${formatNumber(p.priceEgp)} جنيه`}
            onPress={() => onPressProduct?.(p)}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
            <Text style={styles.rank}>{i + 1}</Text>
            <View style={styles.im}>
              {p.imageUrl ? (
                <Image source={{ uri: p.imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
              ) : null}
            </View>
            <View style={styles.tx}>
              <Text style={styles.nm} numberOfLines={1}>
                {p.nameAr}
              </Text>
              {p.searchGrowthPct ? (
                <View style={styles.up}>
                  <Icon name="trend" size={13} color={GROWTH_GREEN} />
                  <Text style={styles.upText} numberOfLines={1}>
                    البحث عنه زاد <Text style={styles.upNum}>{p.searchGrowthPct}%</Text>
                  </Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.price}>
              {formatNumber(p.priceEgp)} <Text style={styles.unit}>EGP</Text>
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
  chips: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface200,
  },
  chipPressed: {
    backgroundColor: colors.violetSoft,
    borderColor: colors.violet,
  },
  chipText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    lineHeight: 20,
    color: colors.ink,
    writingDirection: 'rtl',
  },
  list: {
    gap: 10,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    padding: 8,
    borderRadius: 16,
    backgroundColor: colors.surface200,
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  rowPressed: {
    transform: [{ scale: 0.98 }],
  },
  rank: {
    width: 28,
    textAlign: 'center',
    fontFamily: fonts.latinBoldItalic,
    fontSize: 22,
    lineHeight: 26,
    color: colors.violet,
  },
  im: {
    width: 64,
    height: 64,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface300,
  },
  tx: {
    flex: 1,
    minWidth: 0,
  },
  nm: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  up: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 3,
  },
  upText: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    lineHeight: 16,
    color: GROWTH_GREEN,
    writingDirection: 'rtl',
  },
  upNum: {
    fontFamily: fonts.latinSemibold,
  },
  price: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    writingDirection: 'ltr',
  },
  unit: {
    fontFamily: fonts.latinSemibold,
    fontSize: 11,
    color: colors.inkMuted,
  },
});
