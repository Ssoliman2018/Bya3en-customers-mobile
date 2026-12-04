import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useModeStore } from '@/store/mode';
import { colors, fonts, formatNumber } from '@/theme';

import type { FeaturedProduct } from './api';
import { SectionHeader } from './SectionHeader';

type Props = {
  items: FeaturedProduct[];
  onPressItem?: (item: FeaturedProduct) => void;
  onPressAll?: () => void;
};

export function FeaturedBento({ items, onPressItem, onPressAll }: Props) {
  const [big, ...rest] = items;
  if (!big) return null;

  return (
    <View style={styles.section}>
      <SectionHeader title="مختارات بياعين" actionLabel="عرض الكل" onAction={onPressAll} />
      <View style={styles.bento}>
        <BentoCard item={big} big onPress={() => onPressItem?.(big)} />
        {rest.length ? (
          <View style={styles.stack}>
            {rest.slice(0, 2).map((item) => (
              <BentoCard key={item.id} item={item} onPress={() => onPressItem?.(item)} />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

function BentoCard({ item, big, onPress }: { item: FeaturedProduct; big?: boolean; onPress: () => void }) {
  const sell = useModeStore((s) => s.mode === 'sell');
  const commission = Math.round((item.priceEgp * item.commissionRate) / 100);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.labelAr}، ${item.nameAr}، ${formatNumber(item.priceEgp)} جنيه`}
      style={({ pressed }) => [styles.shadow, big ? styles.big : styles.small, pressed && styles.pressed]}>
      <View style={styles.card}>
        <View style={styles.im}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
          ) : null}
          <Text style={styles.lbl}>{item.labelAr}</Text>
        </View>
        <View style={styles.tx}>
          <Text style={[styles.nm, big && styles.nmBig]} numberOfLines={2}>
            {item.nameAr}
          </Text>
          <View style={styles.priceRow}>
            <Text style={[styles.price, big && styles.priceBig]}>
              {formatNumber(item.priceEgp)} <Text style={styles.unit}>EGP</Text>
            </Text>
            {big && item.compareAtEgp ? <Text style={styles.old}>{formatNumber(item.compareAtEgp)}</Text> : null}
          </View>
          {sell ? (
            <Text style={styles.earn}>
              اكسب <Text style={styles.earnNum}>{formatNumber(commission)} EGP</Text>
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  bento: {
    flexDirection: 'row-reverse',
    gap: 10,
    height: 330,
  },
  stack: {
    flex: 1,
    gap: 10,
  },
  shadow: {
    borderRadius: 24,
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  big: {
    flex: 1.15,
  },
  small: {
    flex: 1,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  card: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.surface200,
  },
  im: {
    flex: 1,
    minHeight: 0,
    backgroundColor: colors.surface300,
  },
  lbl: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: 'rgba(11,15,46,0.78)',
    color: '#FFFFFF',
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 16,
    writingDirection: 'rtl',
  },
  tx: {
    paddingTop: 10,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  nm: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  nmBig: {
    fontSize: 15,
    lineHeight: 22,
  },
  priceRow: {
    flexDirection: 'row-reverse',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 2,
  },
  price: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    writingDirection: 'ltr',
  },
  priceBig: {
    fontSize: 16,
  },
  unit: {
    fontFamily: fonts.latinSemibold,
    fontSize: 11,
    color: colors.inkMuted,
  },
  old: {
    fontFamily: fonts.latinMedium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkMuted,
    textDecorationLine: 'line-through',
  },
  earn: {
    marginTop: 3,
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 16,
    color: colors.earnText,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  earnNum: {
    fontFamily: fonts.latinBold,
  },
});
