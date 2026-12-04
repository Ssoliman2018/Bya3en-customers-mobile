import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { colors, fonts } from '@/theme';

import type { HomeCategory } from './api';
import { categoryImages } from './assets';
import { SectionHeader } from './SectionHeader';

const SIDE = 16;
const COL_GAP = 6;

type Props = {
  categories: HomeCategory[];
  onPressCategory?: (category: HomeCategory) => void;
  onPressAll?: () => void;
};

export function CategoryGrid({ categories, onPressCategory, onPressAll }: Props) {
  const { width } = useWindowDimensions();
  const cellWidth = (width - SIDE * 2 - COL_GAP * 3) / 4;

  return (
    <View style={styles.section}>
      <SectionHeader title="تسوّق حسب القسم" actionLabel="كل الأقسام" onAction={onPressAll} />

      <View style={styles.grid}>
        {categories.map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityLabel={c.nameAr}
            onPress={() => onPressCategory?.(c)}
            style={[styles.cell, { width: cellWidth }]}>
            {({ pressed }) => (
              <>
                <View style={[styles.tile, pressed && styles.tilePressed]}>
                  {categoryImages[c.id] ? (
                    <Image source={categoryImages[c.id]} style={styles.img} contentFit="cover" />
                  ) : (
                    <Icon name="grid" size={30} color={colors.accentText} />
                  )}
                </View>
                <Text style={styles.label} numberOfLines={2}>
                  {c.nameAr}
                </Text>
              </>
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: SIDE,
    marginTop: 24,
  },
  grid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    rowGap: 14,
    columnGap: COL_GAP,
  },
  cell: {
    alignItems: 'center',
    gap: 6,
  },
  tile: {
    width: 60,
    height: 60,
    borderRadius: 20,
    padding: 4,
    backgroundColor: colors.surface200,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  tilePressed: {
    transform: [{ scale: 0.95 }],
  },
  img: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.ink,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
