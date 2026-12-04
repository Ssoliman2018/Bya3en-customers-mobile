import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { commissionEgp, deliveryLabel, discountPct } from '@/lib/productCard';
import { useCartStore } from '@/store/cart';
import { useFavoritesStore, useIsFavorite } from '@/store/favorites';
import { useModeStore } from '@/store/mode';
import { colors, fonts, formatNumber } from '@/theme';
import type { ProductCardData } from '@/types/product';

const GREEN = '#0A6B37';
const RED = '#B3261E';
const HEART = '#E0245E';

type Props = {
  product: ProductCardData;
  onPress?: (product: ProductCardData) => void;
};

/** `.pcard` — 2-column grid product card used on home and listings. */
export function ProductCard({ product: p, onPress }: Props) {
  const sell = useModeStore((s) => s.mode === 'sell');
  const fav = useIsFavorite(p.id);
  const toggleFav = useFavoritesStore((s) => s.toggle);
  const addToCart = useCartStore((s) => s.add);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1200);
    return () => clearTimeout(t);
  }, [added]);

  const discount = discountPct(p);
  const commission = commissionEgp(p);

  const onFav = () => {
    Haptics.selectionAsync();
    toggleFav(p.id);
  };

  const onAdd = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addToCart({ productId: p.id, nameAr: p.nameAr, priceEgp: p.priceEgp, imageUrl: p.imageUrl });
    setAdded(true);
  };

  return (
    <Pressable
      onPress={() => onPress?.(p)}
      accessibilityRole="button"
      accessibilityLabel={p.nameAr}
      style={({ pressed }) => [styles.shadow, pressed && styles.pressed]}>
      <View style={styles.card}>
        <View style={styles.img}>
          {p.imageUrl ? (
            <Image source={{ uri: p.imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
          ) : null}

          {discount > 0 ? (
            <Text style={styles.tag}>
              خصم <Text style={styles.tagNum}>{discount}%</Text>
            </Text>
          ) : p.badgeAr ? (
            <Text style={[styles.tag, styles.tagHot]}>{p.badgeAr}</Text>
          ) : null}

          <Pressable
            onPress={onFav}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={fav ? 'شيل من المفضلة' : 'أضف للمفضلة'}
            accessibilityState={{ selected: fav }}
            style={styles.fav}>
            <Icon name="heart" size={18} color={fav ? HEART : colors.inkMuted} fill={fav ? HEART : 'none'} />
          </Pressable>

          {sell ? null : (
            <Pressable
              onPress={onAdd}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel="أضف للسلة"
              style={({ pressed }) => [styles.add, added && styles.addDone, pressed && styles.addPressed]}>
              <Icon name="plus" size={18} color="#FFFFFF" strokeWidth={2.2} />
            </Pressable>
          )}
        </View>

        <View style={styles.body}>
          {p.brand ? (
            <Text style={styles.brand} numberOfLines={1}>
              {p.brand.toUpperCase()}
            </Text>
          ) : null}
          <Text style={styles.name} numberOfLines={2}>
            {p.nameAr}
          </Text>

          {p.rating ? (
            <View style={styles.rating}>
              <Icon name="star" size={13} color={colors.orange} fill={colors.orange} />
              <Text style={styles.ratingNum}>{p.rating.toFixed(1)}</Text>
              <Text style={styles.ratingCount}>({formatNumber(p.reviewsCount)})</Text>
            </View>
          ) : null}

          <Text style={styles.price}>
            {formatNumber(p.priceEgp)} <Text style={styles.unit}>EGP</Text>
          </Text>
          <View style={styles.was}>
            {discount > 0 && p.compareAtEgp ? (
              <>
                <Text style={styles.old}>{formatNumber(p.compareAtEgp)}</Text>
                <Text style={styles.off}>-{discount}%</Text>
              </>
            ) : null}
          </View>

          <View style={styles.dl}>
            <Icon name={p.fastDelivery ? 'bolt' : 'truck'} size={14} color={GREEN} />
            <Text style={styles.dlText} numberOfLines={1}>
              {deliveryLabel(p.fastDelivery)}
              {p.freeShipping ? (
                <>
                  {' · '}
                  <Text style={styles.free}>مجاناً</Text>
                </>
              ) : null}
            </Text>
          </View>

          <View style={styles.mer}>
            <Icon name="verified" size={13} color={colors.violet} />
            <Text style={styles.merText} numberOfLines={1}>
              بواسطة {p.sellerName}
            </Text>
          </View>

          {sell ? (
            <View style={styles.earnRow}>
              <Icon name="coins" size={14} color={colors.earnText} />
              <View>
                <Text style={styles.earnAmt}>
                  اكسب <Text style={styles.earnNum}>{formatNumber(commission)} EGP</Text>
                </Text>
                <Text style={styles.earnPct}>
                  عمولة <Text style={styles.earnPctNum}>{p.commissionRate}%</Text>
                </Text>
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shadow: {
    flex: 1,
    borderRadius: 16,
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.surface200,
  },
  img: {
    aspectRatio: 1,
    backgroundColor: colors.surface300,
  },
  tag: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: colors.violet,
    color: '#FFFFFF',
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 16,
    writingDirection: 'rtl',
  },
  tagHot: {
    backgroundColor: colors.navy,
  },
  tagNum: {
    fontFamily: fonts.latinBold,
  },
  fav: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    boxShadow: '0 1px 3px rgba(11,15,46,0.12)',
  },
  add: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.violet,
  },
  addDone: {
    backgroundColor: GREEN,
  },
  addPressed: {
    transform: [{ scale: 0.9 }],
  },
  body: {
    paddingTop: 10,
    paddingHorizontal: 10,
    paddingBottom: 12,
    gap: 2,
  },
  brand: {
    fontFamily: fonts.latinSemibold,
    fontSize: 11.5,
    lineHeight: 14,
    letterSpacing: 0.23,
    color: colors.inkMuted,
    textAlign: 'right',
  },
  name: {
    minHeight: 38,
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  rating: {
    marginTop: 2,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  ratingNum: {
    fontFamily: fonts.latinBold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.ink,
  },
  ratingCount: {
    fontFamily: fonts.latinMedium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkMuted,
  },
  price: {
    marginTop: 6,
    fontFamily: fonts.latinBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'ltr',
  },
  unit: {
    fontFamily: fonts.latinSemibold,
    fontSize: 12,
    color: colors.inkMuted,
  },
  was: {
    minHeight: 16,
    flexDirection: 'row-reverse',
    alignItems: 'baseline',
    gap: 6,
  },
  old: {
    fontFamily: fonts.latinMedium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkMuted,
    textDecorationLine: 'line-through',
  },
  off: {
    fontFamily: fonts.latinBold,
    fontSize: 12,
    lineHeight: 16,
    color: RED,
  },
  dl: {
    marginTop: 4,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  dlText: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 17,
    color: colors.ink,
    writingDirection: 'rtl',
  },
  free: {
    color: GREEN,
  },
  mer: {
    marginTop: 2,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  merText: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
    writingDirection: 'rtl',
  },
  earnRow: {
    marginTop: 8,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: colors.orangeSoft,
  },
  earnAmt: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.earnText,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  earnNum: {
    fontFamily: fonts.latinBold,
  },
  earnPct: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    lineHeight: 14,
    color: colors.inkMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  earnPctNum: {
    fontFamily: fonts.latinSemibold,
  },
});
