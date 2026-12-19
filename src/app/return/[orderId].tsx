import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  Card,
  CardTitle,
  Choice,
  Field,
  formStyles,
  money,
  Notice,
  PrimaryButton,
  ScreenHeader,
  SumRow,
} from '@/components/ui/Form';
import { Icon } from '@/components/ui/Icon';
import { useProfile } from '@/features/account/api';
import { errorText } from '@/features/account/errors';
import {
  type MyOrder,
  openReturn,
  REFUND_METHOD_AR,
  type RefundMethod,
  RETURN_REASON_AR,
  type ReturnLine,
  type ReturnReason,
  returnableQty,
  returnDeadline,
  useMyOrder,
  useRequestReturn,
  useReturnPolicy,
  useReturnQuote,
} from '@/features/checkout/api';
import { colors, fonts } from '@/theme';

/* The customer picks what goes back and why; the server works out the money
   (quote_my_return) and checks everything again on request_return. */

const REASONS: ReturnReason[] = ['defective', 'damaged', 'wrong_item', 'changed_mind'];
const WALLET_RE = /^01[0125][0-9]{8}$/;
const INSTAPAY_RE = /^([a-z0-9._-]{2,40}@instapay|01[0125][0-9]{8})$/;

function cleanAccount(value: string) {
  const ascii = value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  return ascii.replace(/\s/g, '').toLowerCase();
}

export default function ReturnScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const order = useMyOrder(orderId);

  return (
    <View style={formStyles.screen}>
      <ScreenHeader title="رجّع منتج" subtitle={order.data ? `طلب ${order.data.code}` : undefined} fallback="/orders" />
      {order.isPending ? (
        <View style={formStyles.center}>
          <ActivityIndicator color={colors.violet} />
        </View>
      ) : !order.data ? (
        <View style={formStyles.center}>
          <Text style={formStyles.text}>الطلب مش موجود.</Text>
        </View>
      ) : (
        <ReturnForm order={order.data} />
      )}
    </View>
  );
}

function ReturnForm({ order }: { order: MyOrder }) {
  const policy = useReturnPolicy();
  const profile = useProfile();
  const request = useRequestReturn();
  const available = useMemo(() => returnableQty(order), [order]);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [reason, setReason] = useState<ReturnReason | null>(null);
  const [details, setDetails] = useState('');
  const [method, setMethod] = useState<RefundMethod>('wallet');
  // null = untouched: show the phone they ordered with, where most refunds go.
  const [typed, setAccount] = useState<string | null>(null);
  const account = typed ?? profile.data?.phone ?? '';
  const [errors, setErrors] = useState<Record<string, string>>({});
  const clear = (key: string) => setErrors((e) => (e[key] ? { ...e, [key]: '' } : e));

  const lines: ReturnLine[] = Object.entries(qty)
    .filter(([, n]) => n > 0)
    .map(([order_item_id, n]) => ({ order_item_id, qty: n }));
  const quote = useReturnQuote(order.id, lines, reason);
  const deadline = returnDeadline(order, policy.data);
  const blocked = openReturn(order)
    ? 'عندك طلب مرتجع لسه شغال على الطلب ده.'
    : policy.data && !deadline
      ? 'مدة الإرجاع للطلب ده خلصت.'
      : null;

  const step = (id: string, by: number) => {
    clear('items');
    setQty((q) => ({
      ...q,
      [id]: Math.min(available[id] ?? 0, Math.max(0, (q[id] ?? 0) + by)),
    }));
  };

  const submit = () => {
    const next: Record<string, string> = {};
    const acc = cleanAccount(account);
    if (lines.length === 0) next.items = 'اختار المنتج اللي عايز ترجّعه والكمية';
    if (!reason) next.reason = 'اختار سبب الإرجاع';
    if (details.trim().length > 500) next.details = 'التفاصيل لحد 500 حرف';
    if (method === 'wallet' && !WALLET_RE.test(acc))
      next.account = 'رقم المحفظة 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015';
    if (method === 'instapay' && !INSTAPAY_RE.test(acc))
      next.account = 'اكتب رقم موبايلك على إنستاباي أو عنوانك زي name@instapay';
    setErrors(next);
    if (Object.values(next).some(Boolean) || !reason) return;

    request.mutate(
      { orderId: order.id, lines, reason, details, method, refundTo: acc },
      { onSuccess: () => router.back() },
    );
  };

  if (blocked) {
    return (
      <View style={formStyles.center}>
        <Text style={formStyles.text}>{blocked}</Text>
        <PrimaryButton label="ارجع للطلب" variant="outline" onPress={() => router.back()} />
      </View>
    );
  }

  const q = quote.data;

  return (
    <>
      <ScrollView contentContainerStyle={formStyles.content} keyboardShouldPersistTaps="handled">
        <Card>
          <CardTitle>هترجّع إيه؟</CardTitle>
          {order.order_items.map((i) => {
            const max = available[i.id] ?? 0;
            const n = qty[i.id] ?? 0;
            return (
              <View key={i.id} style={[styles.item, max === 0 && styles.itemOff]}>
                <View style={styles.flex}>
                  <Text style={styles.itemName}>{i.product_name_ar}</Text>
                  {i.options_ar ? <Text style={formStyles.muted}>{i.options_ar}</Text> : null}
                  <Text style={formStyles.muted}>
                    {max === 0 ? 'مش متاح للإرجاع' : `متاح ${max} · القطعة بـ ${money(i.unit_price_egp)}`}
                  </Text>
                </View>
                {max > 0 ? (
                  <View style={styles.stepper}>
                    <Pressable
                      onPress={() => step(i.id, 1)}
                      style={styles.stepBtn}
                      hitSlop={6}
                      accessibilityLabel="زوّد"
                      accessibilityRole="button">
                      <Icon name="plus" size={16} color={n < max ? colors.ink : colors.borderStrong} />
                    </Pressable>
                    <Text style={styles.stepQty}>{n}</Text>
                    <Pressable
                      onPress={() => step(i.id, -1)}
                      style={styles.stepBtn}
                      hitSlop={6}
                      accessibilityLabel="قلّل"
                      accessibilityRole="button">
                      <Icon name="minus" size={16} color={n > 0 ? colors.ink : colors.borderStrong} />
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
          {errors.items ? <Text style={styles.error}>{errors.items}</Text> : null}
        </Card>

        <Card>
          <CardTitle>ليه هترجّعه؟</CardTitle>
          {REASONS.map((r) => (
            <Choice
              key={r}
              label={RETURN_REASON_AR[r]}
              hint={
                r === 'changed_mind'
                  ? `بنخصم ${money(policy.data?.changed_mind_fee_egp ?? 0)} شحن المرتجع، والمنتج لازم يرجع بحالته`
                  : 'فلوس المنتج كلها بترجعلك'
              }
              selected={reason === r}
              onPress={() => {
                clear('reason');
                setReason(r);
              }}
            />
          ))}
          {errors.reason ? <Text style={styles.error}>{errors.reason}</Text> : null}
          <Field
            label="تفاصيل (اختياري)"
            value={details}
            onChangeText={setDetails}
            placeholder="مثلاً: السوستة مقطوعة"
            multiline
            maxLength={500}
            error={errors.details}
          />
        </Card>

        <Card>
          <CardTitle>فلوسك ترجع على</CardTitle>
          {(['wallet', 'instapay'] as RefundMethod[]).map((m) => (
            <Choice
              key={m}
              label={REFUND_METHOD_AR[m]}
              selected={method === m}
              onPress={() => {
                clear('account');
                setMethod(m);
              }}
            />
          ))}
          <Field
            label={method === 'wallet' ? 'رقم المحفظة' : 'رقمك أو عنوانك على إنستاباي'}
            value={account}
            onChangeText={(v) => {
              clear('account');
              setAccount(v);
            }}
            ltr
            autoCapitalize="none"
            keyboardType={method === 'wallet' ? 'phone-pad' : 'email-address'}
            placeholder={method === 'wallet' ? '01xxxxxxxxx' : 'name@instapay'}
            error={errors.account}
          />
        </Card>

        {lines.length > 0 && reason ? (
          <Card>
            <CardTitle>هيرجعلك</CardTitle>
            {quote.isFetching && !q ? <ActivityIndicator color={colors.violet} /> : null}
            {quote.isError ? <Notice tone="error">{errorText(quote.error)}</Notice> : null}
            {q ? (
              <>
                <SumRow label="المنتجات" value={money(q.items_egp)} />
                {q.shipping_refund_egp > 0 ? <SumRow label="الشحن" value={money(q.shipping_refund_egp)} /> : null}
                {q.service_fee_refund_egp > 0 ? (
                  <SumRow label="رسوم الخدمة" value={money(q.service_fee_refund_egp)} />
                ) : null}
                {q.return_fee_egp > 0 ? <SumRow label="شحن المرتجع" value={`− ${money(q.return_fee_egp)}`} /> : null}
                <SumRow label="الإجمالي" value={money(q.refund_egp)} big />
                <Text style={formStyles.muted}>
                  هنراجع طلبك، ولو اتوافق عليه مندوب هيستلم المنتج منك. الفلوس بتتحوّل بعد ما المنتج يوصلنا.
                </Text>
              </>
            ) : null}
          </Card>
        ) : null}

        {request.isError ? <Notice tone="error">{errorText(request.error)}</Notice> : null}
      </ScrollView>
      <View style={formStyles.footer}>
        <PrimaryButton
          label={q ? `ابعت طلب المرتجع · ${money(q.refund_egp)}` : 'ابعت طلب المرتجع'}
          onPress={submit}
          busy={request.isPending}
          disabled={quote.isFetching}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  item: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  itemOff: { opacity: 0.5 },
  itemName: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.ink,
    textAlign: 'right',
  },
  stepper: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 4,
  },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface100,
  },
  stepQty: {
    fontFamily: fonts.latinBold,
    fontSize: 15,
    minWidth: 18,
    textAlign: 'center',
    color: colors.ink,
  },
  error: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#B3261E',
    textAlign: 'right',
  },
});
