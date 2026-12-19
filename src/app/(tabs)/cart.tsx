import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formStyles, money, PrimaryButton } from '@/components/ui/Form';
import { Icon } from '@/components/ui/Icon';
import { useSession } from '@/features/account/session';
import { type CartItem, lineKey, MAX_LINE_QTY, useCartStore } from '@/store/cart';
import { colors, fonts, radius } from '@/theme';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const items = useCartStore((s) => s.items);
  const session = useSession();
  const estimate = items.reduce((sum, i) => sum + i.priceEgp * i.qty, 0);
  const pieces = items.reduce((sum, i) => sum + i.qty, 0);

  const checkout = () => {
    if (!session) {
      router.push({ pathname: '/auth/sign-in', params: { next: '/checkout' } });
      return;
    }
    router.push('/checkout');
  };

  return (
    <View style={formStyles.screen}>
      <View style={[styles.head, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>السلة</Text>
        {pieces ? <Text style={formStyles.muted}>{pieces} قطعة</Text> : null}
      </View>

      {items.length === 0 ? (
        <View style={formStyles.center}>
          <Icon name="cart" size={44} color={colors.borderStrong} />
          <Text style={formStyles.text}>السلة فاضية</Text>
          <PrimaryButton label="اتسوّق دلوقتي" onPress={() => router.navigate('/')} style={{ alignSelf: 'stretch' }} />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={formStyles.content}>
            {items.map((item) => (
              <CartLine key={lineKey(item)} item={item} />
            ))}
            <Text style={formStyles.muted}>الشحن ورسوم الخدمة بيتحسبوا في الخطوة الجاية حسب عنوانك.</Text>
          </ScrollView>
          <View style={formStyles.footer}>
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>المنتجات</Text>
              <Text style={styles.sumValue}>{money(estimate)}</Text>
            </View>
            <PrimaryButton label="كمّل الطلب" onPress={checkout} />
          </View>
        </>
      )}
    </View>
  );
}

function CartLine({ item }: { item: CartItem }) {
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const key = lineKey(item);

  return (
    <View style={styles.line}>
      <Pressable onPress={() => router.push(`/product/${item.productId}`)}>
        {item.imageUrl ? (
          <Image source={item.imageUrl} style={styles.img} contentFit="cover" />
        ) : (
          <View style={[styles.img, styles.imgEmpty]} />
        )}
      </Pressable>
      <View style={styles.flex}>
        <Text style={styles.name} numberOfLines={2}>
          {item.nameAr}
        </Text>
        {item.options ? <Text style={formStyles.muted}>{item.options}</Text> : null}
        <Text style={styles.price}>{money(item.priceEgp)}</Text>
        <View style={styles.qtyRow}>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => setQty(key, item.qty + 1)}
              disabled={item.qty >= MAX_LINE_QTY}
              hitSlop={6}
              accessibilityLabel="زوّد"
              style={styles.step}>
              <Icon name="plus" size={16} color={item.qty >= MAX_LINE_QTY ? colors.border : colors.ink} />
            </Pressable>
            <Text style={styles.qty}>{item.qty}</Text>
            <Pressable
              onPress={() => setQty(key, item.qty - 1)}
              hitSlop={6}
              accessibilityLabel="قلّل"
              style={styles.step}>
              <Icon name="minus" size={16} color={colors.ink} />
            </Pressable>
          </View>
          <Pressable onPress={() => remove(key)} hitSlop={6} accessibilityRole="button">
            <Text style={styles.remove}>شيل</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  head: {
    paddingHorizontal: 16,
    paddingBottom: 4,
    flexDirection: 'row-reverse',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 26,
    lineHeight: 38,
    color: colors.ink,
    textAlign: 'right',
  },
  line: {
    flexDirection: 'row-reverse',
    gap: 12,
    padding: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface200,
  },
  img: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    backgroundColor: colors.surface300,
  },
  imgEmpty: { borderWidth: 1, borderColor: colors.border },
  name: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 21,
    color: colors.ink,
    textAlign: 'right',
  },
  price: {
    fontFamily: fonts.latinSemibold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'right',
  },
  qtyRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  stepper: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
  },
  step: {
    width: 34,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: {
    minWidth: 24,
    textAlign: 'center',
    fontFamily: fonts.latinSemibold,
    fontSize: 14,
    color: colors.ink,
  },
  remove: { fontFamily: fonts.bold, fontSize: 13, color: '#B3261E' },
  sumRow: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  sumLabel: { fontFamily: fonts.medium, fontSize: 14, color: colors.inkMuted },
  sumValue: { fontFamily: fonts.latinBold, fontSize: 16, color: colors.ink },
});
