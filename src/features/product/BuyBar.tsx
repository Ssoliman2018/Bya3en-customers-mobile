import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { colors, fonts } from '@/theme';

import { status } from './tokens';

export const MAX_QTY = 10;

type Props = {
  sell: boolean;
  qty: number;
  onQty: (qty: number) => void;
  added: boolean;
  onAdd: () => void;
  onBuyNow: () => void;
  onPromote: () => void;
  onLink: () => void;
};

/** `.buybar` — quantity + add/buy in تسوّق mode, promote/link in بيع mode. */
export function BuyBar({ sell, qty, onQty, added, onAdd, onBuyNow, onPromote, onLink }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
      {sell ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="أضف للسلة"
            onPress={onAdd}
            style={({ pressed }) => [styles.cartic, added && styles.cartDone, pressed && styles.pressed]}>
            <Icon name={added ? 'check' : 'cart'} size={22} color={added ? '#FFFFFF' : colors.accentText} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onPromote}
            style={({ pressed }) => [styles.btn, styles.secondary, pressed && styles.pressed]}>
            <Icon name="mega" size={18} color={colors.accentText} />
            <Text style={[styles.btnText, styles.secondaryText]}>روّج للمنتج</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onLink}
            style={({ pressed }) => [styles.btn, styles.earn, pressed && styles.pressed]}>
            <Icon name="link" size={18} color={colors.inkOnOrange} />
            <Text style={[styles.btnText, styles.earnText]}>ولّد لينك</Text>
          </Pressable>
        </>
      ) : (
        <>
          <View style={styles.qty} accessibilityLabel="الكمية">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="زوّد"
              disabled={qty >= MAX_QTY}
              onPress={() => onQty(qty + 1)}
              style={styles.qtyBtn}>
              <Icon name="plus" size={18} color={qty >= MAX_QTY ? colors.borderStrong : colors.ink} />
            </Pressable>
            <Text style={styles.qtyNum}>{qty}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="قلّل"
              disabled={qty <= 1}
              onPress={() => onQty(qty - 1)}
              style={styles.qtyBtn}>
              <Icon name="minus" size={18} color={qty <= 1 ? colors.borderStrong : colors.ink} />
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={onAdd}
            style={({ pressed }) => [styles.btn, styles.primary, added && styles.done, pressed && styles.pressed]}>
            <Icon name={added ? 'check' : 'cart'} size={18} color="#FFFFFF" />
            <Text style={[styles.btnText, styles.primaryText]}>{added ? 'اتضاف للسلة' : 'أضف للسلة'}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onBuyNow}
            style={({ pressed }) => [styles.btn, styles.secondary, styles.narrow, pressed && styles.pressed]}>
            <Text style={[styles.btnText, styles.secondaryText]}>اشتري دلوقتي</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingTop: 10,
    paddingHorizontal: 16,
    backgroundColor: colors.surface200,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    boxShadow: '0 -6px 24px rgba(11,15,46,0.08)',
  },
  qty: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  qtyBtn: {
    width: 36,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyNum: {
    minWidth: 22,
    textAlign: 'center',
    fontFamily: fonts.latinBold,
    fontSize: 15,
    color: colors.ink,
  },
  btn: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 8,
    borderRadius: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  narrow: {
    flex: 0.85,
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 24,
  },
  primary: {
    backgroundColor: colors.violet,
    boxShadow: '0 8px 24px rgba(122,0,255,0.28)',
  },
  primaryText: {
    color: '#FFFFFF',
  },
  done: {
    backgroundColor: status.okFg,
    boxShadow: 'none',
  },
  secondary: {
    backgroundColor: colors.violetSoft,
  },
  secondaryText: {
    color: colors.accentText,
  },
  earn: {
    backgroundColor: colors.orange,
  },
  earnText: {
    color: colors.inkOnOrange,
  },
  cartic: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.violetSoft,
  },
  cartDone: {
    backgroundColor: status.okFg,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
