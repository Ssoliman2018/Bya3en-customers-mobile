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

/** `.lcard` — full-width row card for the listing's list view. */
export function ProductListCard({ product: p, onPress }: Props) {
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
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.img}>
        {p.imageUrl ? (
          <Image source={{ uri: p.imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        ) : null}
        <Pressable
          onPress={onFav}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={fav ? 'شيل من المفضلة' : 'أضف للمفضلة'}
          accessibilityState={{ selected: fav }}
          style={styles.fav}>
          <Icon name="heart" size={16} color={fav ? HEART : colors.inkMuted} fill={fav ? HEART : 'none'} />
        </Pressable>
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

        <View style={styles.row}>
          <Text style={styles.price}>
            {formatNumber(p.priceEgp)} <Text style={styles.unit}>EGP</Text>
            {discount > 0 && p.compareAtEgp ? (
              <>
                {'  '}
                <Text style={styles.old}>{formatNumber(p.compareAtEgp)}</Text> <Text style={styles.off}>-{discount}%</Text>
              </>
            ) : null}
          </Text>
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

        <View style={styles.line}>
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

        <View style={styles.line}>
          <Icon name="verified" size={13} color={colors.violet} />
          <Text style={styles.merText} numberOfLines={1}>
            بواسطة {p.sellerName}
          </Text>
        </View>

        {sell ? (
          <View style={styles.earnRow}>
            <Icon name="coins" size={14} color={colors.earnText} />
            <Text style={styles.earnAmt}>
              اكسب <Text style={styles.earnNum}>{formatNumber(commissionEgp(p))} EGP</Text>
              <Text style={styles.earnPct}>
                {'  '}عمولة <Text style={styles.earnPctNum}>{p.commissionRate}%</Text>
              </Text>
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row-reverse',
    gap: 12,
    padding: 8,
    borderRadius: 16,
    backgroundColor: colors.surface200,
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  img: {
    width: 116,
    height: 116,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface300,
  },
  fav: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    boxShadow: '0 1px 3px rgba(11,15,46,0.12)',
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: 3,
    paddingVertical: 4,
  },
  brand: {
    fontFamily: fonts.latinSemibold,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.6,
    color: colors.inkMuted,
    textAlign: 'right',
  },
  name: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 21,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  rating: {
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
  row: {
    marginTop: 4,
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  price: {
    flexShrink: 1,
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
  old: {
    fontFamily: fonts.latinMedium,
    fontSize: 12,
    color: colors.inkMuted,
    textDecorationLine: 'line-through',
  },
  off: {
    fontFamily: fonts.latinBold,
    fontSize: 11,
    color: RED,
  },
  add: {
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
  line: {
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
  merText: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
    writingDirection: 'rtl',
  },
  earnRow: {
    marginTop: 4,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: colors.orangeSoft,
  },
  earnAmt: {
    flexShrink: 1,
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
    color: colors.inkMuted,
  },
  earnPctNum: {
    fontFamily: fonts.latinSemibold,
  },
});
