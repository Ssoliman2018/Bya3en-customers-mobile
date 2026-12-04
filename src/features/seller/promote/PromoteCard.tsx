import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { fmt } from '@/features/seller/demo';
import { promoStats } from '@/features/seller/links';
import { SD } from '@/features/seller/ui';
import { commissionEgp } from '@/lib/productCard';
import { colors, fonts } from '@/theme';
import type { ProductCardData } from '@/types/product';

type Props = {
  product: ProductCardData;
  hot: string | null;
  onOpen: (p: ProductCardData) => void;
  onGenerate: (p: ProductCardData) => void;
  onShare: (p: ProductCardData) => void;
};

export const PromoteCard = memo(function PromoteCard({ product: p, hot, onOpen, onGenerate, onShare }: Props) {
  const stats = promoStats(p);
  return (
    <Pressable
      onPress={() => onOpen(p)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.apc, pressed && styles.pressed]}>
      <View style={styles.im}>
        <Image source={p.imageUrl} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
        <View style={styles.rate}>
          <Text style={styles.rateText}>{p.commissionRate}%</Text>
        </View>
      </View>

      <View style={styles.tx}>
        <Text style={styles.nm} numberOfLines={2}>
          {p.nameAr}
        </Text>
        <Text style={styles.pr} numberOfLines={1}>
          سعر البيع <Text style={styles.prNum}>{fmt(p.priceEgp)} EGP</Text> · {p.sellerName}
        </Text>
        <View style={styles.ern}>
          <Text style={styles.ernLabel}>ربحك المتوقع</Text>
          <Text style={styles.ernValue}>{fmt(commissionEgp(p))} EGP</Text>
        </View>
        <Text style={styles.st}>
          تحويل <Text style={styles.num}>{stats.conv.toFixed(1)}%</Text> ·{' '}
          <Text style={styles.num}>{stats.promoters}</Text> بيّاع بيروّجوه
        </Text>
        <View style={styles.bt}>
          <Pressable
            onPress={() => onGenerate(p)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.gen, pressed && styles.btnPressed]}>
            <Icon name="link" size={18} color={colors.navy} strokeWidth={2} />
            <Text style={styles.genText}>ولّد لينك</Text>
          </Pressable>
          <Pressable
            onPress={() => onShare(p)}
            accessibilityRole="button"
            accessibilityLabel="شارك على طول"
            style={({ pressed }) => [styles.sq, pressed && styles.btnPressed]}>
            <Icon name="share" size={18} color={SD.accent} strokeWidth={2} />
          </Pressable>
        </View>
      </View>

      {hot ? (
        <View style={styles.hot}>
          <Text style={styles.hotText}>{hot}</Text>
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  apc: {
    flexDirection: 'row-reverse',
    gap: 12,
    marginTop: 14,
    marginHorizontal: 16,
    padding: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  pressed: {
    opacity: 0.9,
  },
  im: {
    width: 104,
    height: 104,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  rate: {
    position: 'absolute',
    top: 6,
    right: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.orange,
  },
  rateText: {
    fontFamily: fonts.latinExtrabold,
    fontSize: 12,
    lineHeight: 18,
    color: colors.navy,
  },
  tx: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  nm: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
    textAlign: 'right',
  },
  pr: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  prNum: {
    fontFamily: fonts.latinBold,
    fontSize: 13,
    color: SD.ink,
  },
  ern: {
    flexDirection: 'row-reverse',
    alignItems: 'baseline',
    gap: 6,
  },
  ernLabel: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    color: SD.muted,
  },
  ernValue: {
    fontFamily: fonts.latinExtrabold,
    fontSize: 20,
    lineHeight: 28,
    color: SD.earn,
  },
  st: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  bt: {
    flexDirection: 'row-reverse',
    gap: 6,
    marginTop: 6,
  },
  gen: {
    flex: 1,
    minHeight: 38,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: colors.orange,
  },
  genText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.navy,
  },
  sq: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SD.violetSoft,
  },
  btnPressed: {
    transform: [{ scale: 0.96 }],
  },
  hot: {
    position: 'absolute',
    top: -9,
    left: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundImage: `linear-gradient(90deg, ${colors.orange}, ${colors.magenta})`,
  },
  hotText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    lineHeight: 16,
    color: '#FFFFFF',
  },
});
