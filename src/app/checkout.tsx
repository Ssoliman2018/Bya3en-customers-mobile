import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  Card,
  CardTitle,
  Choice,
  formStyles,
  money,
  Notice,
  PrimaryButton,
  ScreenHeader,
  SumRow,
} from '@/components/ui/Form';
import { addressLine, useAddresses, useProfile } from '@/features/account/api';
import { errorText } from '@/features/account/errors';
import { useSession } from '@/features/account/session';
import {
  METHOD_AR,
  newRequestId,
  usePaymentOptions,
  usePlaceOrder,
  useQuote,
} from '@/features/checkout/api';
import { useCartStore } from '@/store/cart';
import { useCheckoutStore } from '@/store/checkout';
import { colors, fonts, radius } from '@/theme';

export default function CheckoutScreen() {
  const session = useSession();
  const profile = useProfile();

  useEffect(() => {
    if (session === null) router.replace({ pathname: '/auth/sign-in', params: { next: '/checkout' } });
  }, [session]);

  useEffect(() => {
    if (profile.isSuccess && !profile.data) router.replace({ pathname: '/profile', params: { next: '/checkout' } });
  }, [profile.isSuccess, profile.data]);

  if (!session || profile.isPending || !profile.data) {
    return (
      <View style={formStyles.screen}>
        <ScreenHeader title="إتمام الطلب" fallback="/cart" />
        <View style={formStyles.center}>
          <ActivityIndicator color={colors.violet} />
        </View>
      </View>
    );
  }
  return <Checkout />;
}

function Checkout() {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clear);
  const addresses = useAddresses();
  const options = usePaymentOptions();
  const { addressId, method, setAddress, setMethod } = useCheckoutStore();
  const place = usePlaceOrder();
  const [notes, setNotes] = useState('');
  const [requestId, setRequestId] = useState(newRequestId);

  const address =
    addresses.data?.find((a) => a.id === addressId) ??
    addresses.data?.find((a) => a.is_default) ??
    addresses.data?.[0] ??
    null;
  const quote = useQuote(items, address?.governorate_id);
  const methods = options.data?.methods ?? [];
  const chosen = methods.find((m) => m.method === method) ?? methods[0] ?? null;

  useEffect(() => {
    if (items.length === 0 && !place.isSuccess) router.replace('/cart');
  }, [items.length, place.isSuccess]);

  const submit = () => {
    if (!address || !quote.data || !chosen) return;
    place.mutate(
      {
        items,
        addressId: address.id,
        method: chosen.method,
        expectedTotal: quote.data.total_egp,
        requestId,
        notes,
      },
      {
        onSuccess: (order) => {
          clearCart();
          setAddress(null);
          setRequestId(newRequestId());
          router.replace({ pathname: '/order/[id]', params: { id: order.order_id, fresh: '1' } });
        },
        onError: (e) => {
          if ((e as { message?: string }).message === 'price_changed') void quote.refetch();
        },
      },
    );
  };

  const q = quote.data;
  const days =
    q?.delivery_days_min && q.delivery_days_max
      ? q.delivery_days_min === q.delivery_days_max
        ? `${q.delivery_days_min} يوم`
        : `${q.delivery_days_min}–${q.delivery_days_max} أيام`
      : null;

  return (
    <View style={formStyles.screen}>
      <ScreenHeader title="إتمام الطلب" fallback="/cart" />
      <ScrollView contentContainerStyle={formStyles.content} keyboardShouldPersistTaps="handled">
        {/* address */}
        <Card>
          <View style={styles.titleRow}>
            <CardTitle>التوصيل لـ</CardTitle>
            {address ? (
              <Pressable onPress={() => router.push({ pathname: '/addresses', params: { pick: '1' } })} hitSlop={6}>
                <Text style={styles.change}>غيّر</Text>
              </Pressable>
            ) : null}
          </View>
          {addresses.isPending ? (
            <ActivityIndicator color={colors.violet} />
          ) : address ? (
            <>
              <Text style={formStyles.text}>
                {address.recipient_name} · <Text style={formStyles.num}>{address.phone}</Text>
              </Text>
              <Text style={formStyles.muted}>
                {q?.governorate_ar ? `${q.governorate_ar}، ` : ''}
                {addressLine(address)}
              </Text>
            </>
          ) : (
            <PrimaryButton
              label="ضيف عنوان التوصيل"
              variant="outline"
              onPress={() => router.push({ pathname: '/addresses/edit', params: { pick: '1' } })}
            />
          )}
        </Card>

        {/* items + price */}
        <Card>
          <CardTitle>طلبك</CardTitle>
          {!address ? (
            <Text style={formStyles.muted}>اختار العنوان عشان نحسب الشحن.</Text>
          ) : quote.isPending ? (
            <ActivityIndicator color={colors.violet} />
          ) : quote.isError ? (
            <Notice tone="error">{errorText(quote.error)}</Notice>
          ) : q ? (
            <>
              {q.lines.map((l, i) => (
                <View key={`${l.product_id}-${i}`} style={styles.line}>
                  <View style={styles.flex}>
                    <Text style={styles.lineName} numberOfLines={2}>
                      {l.name_ar}
                    </Text>
                    {l.options_ar ? <Text style={formStyles.muted}>{l.options_ar}</Text> : null}
                  </View>
                  <Text style={styles.lineQty}>×{l.qty}</Text>
                  <Text style={styles.linePrice}>{money(l.line_total_egp)}</Text>
                </View>
              ))}
              <View style={styles.sep} />
              <SumRow label="المنتجات" value={money(q.list_total_egp)} />
              {q.discount_egp > 0 ? <SumRow label="خصم الشراء من التطبيق" value={`− ${money(q.discount_egp)}`} /> : null}
              <SumRow label={`الشحن (${q.charged_weight_kg} كجم)`} value={money(q.shipping_egp)} />
              {q.service_fee_egp > 0 ? (
                <SumRow label={`رسوم الخدمة ${q.service_fee_pct}%`} value={money(q.service_fee_egp)} />
              ) : null}
              <SumRow label="الإجمالي" value={money(q.total_egp)} big />
              {days ? <Text style={formStyles.muted}>التوصيل خلال {days} من تأكيد الدفع.</Text> : null}
            </>
          ) : null}
        </Card>

        {/* payment */}
        <Card>
          <CardTitle>الدفع</CardTitle>
          {options.isPending ? (
            <ActivityIndicator color={colors.violet} />
          ) : methods.length === 0 ? (
            <Notice tone="warn">الدفع متوقف مؤقتاً. جرّب كمان شوية.</Notice>
          ) : (
            <>
              <Text style={formStyles.muted}>
                الدفع مقدّم بالتحويل. بعد ما تأكّد الطلب هنوريك الحساب اللي تحوّل عليه، وقدامك{' '}
                {options.data?.hold_hours ?? 2} ساعة تحوّل وتكتب رقم العملية.
              </Text>
              {methods.map((m) => (
                <Choice
                  key={m.method}
                  label={METHOD_AR[m.method] ?? m.method}
                  selected={chosen?.method === m.method}
                  onPress={() => setMethod(m.method)}
                />
              ))}
            </>
          )}
        </Card>

        <Card>
          <CardTitle>ملاحظة للتوصيل (اختياري)</CardTitle>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="مثلاً: اتصلوا قبلها بساعة"
            placeholderTextColor={colors.borderStrong}
            multiline
            maxLength={500}
            style={styles.notes}
          />
        </Card>

        {place.isError ? <Notice tone="error">{errorText(place.error)}</Notice> : null}
      </ScrollView>

      <View style={formStyles.footer}>
        <PrimaryButton
          label={q ? `أكّد الطلب · ${money(q.total_egp)}` : 'أكّد الطلب'}
          onPress={submit}
          busy={place.isPending}
          disabled={!address || !q || !chosen || quote.isFetching}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  titleRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  change: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.accentText },
  line: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  lineName: { fontFamily: fonts.semibold, fontSize: 13.5, lineHeight: 20, color: colors.ink, textAlign: 'right' },
  lineQty: { fontFamily: fonts.latinMedium, fontSize: 13, color: colors.inkMuted },
  linePrice: { fontFamily: fonts.latinSemibold, fontSize: 13.5, color: colors.ink, minWidth: 80, textAlign: 'left' },
  sep: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
  notes: {
    minHeight: 64,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
    textAlign: 'right',
    textAlignVertical: 'top',
  },
});
