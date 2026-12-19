import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Card,
  CardTitle,
  Field,
  formStyles,
  money,
  Notice,
  PrimaryButton,
  ScreenHeader,
  SumRow,
} from '@/components/ui/Form';
import { Icon } from '@/components/ui/Icon';
import { errorText } from '@/features/account/errors';
import {
  METHOD_AR,
  type MyOrder,
  type MyReturn,
  openReturn,
  orderStage,
  REFUND_METHOD_AR,
  RETURN_REASON_AR,
  RETURN_STATUS_AR,
  returnableQty,
  returnDeadline,
  useCancelOrder,
  useCancelReturn,
  useMyOrder,
  usePaymentOptions,
  useReturnPolicy,
  useSubmitReference,
} from '@/features/checkout/api';
import { copyText } from '@/lib/clipboard';
import { colors, fonts } from '@/theme';

const REF_RE = /^[A-Z0-9-]{6,40}$/;

export default function OrderScreen() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const order = useMyOrder(id);

  return (
    <View style={formStyles.screen}>
      <ScreenHeader title={order.data ? `طلب ${order.data.code}` : 'الطلب'} fallback="/orders" />
      {order.isPending ? (
        <View style={formStyles.center}>
          <ActivityIndicator color={colors.violet} />
        </View>
      ) : !order.data ? (
        <View style={formStyles.center}>
          <Text style={formStyles.text}>الطلب مش موجود.</Text>
        </View>
      ) : (
        <OrderBody order={order.data} fresh={!!fresh} />
      )}
    </View>
  );
}

function OrderBody({ order, fresh }: { order: MyOrder; fresh: boolean }) {
  const stage = orderStage(order);
  const a = order.shipping_address ?? {};

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={formStyles.content} keyboardShouldPersistTaps="handled">
        {fresh && order.payment_status === 'awaiting' ? (
          <Notice>الطلب اتسجّل والمنتجات محجوزة ليك. فاضل التحويل.</Notice>
        ) : null}

        <View style={[styles.stage, styles[`tone_${stage.tone}`]]}>
          <Text style={styles.stageText}>{stage.label}</Text>
        </View>

        {order.payment_status === 'awaiting' ? <PayCard order={order} /> : null}
        {order.payment_status === 'submitted' ? (
          <Card>
            <CardTitle>بنراجع التحويل</CardTitle>
            <Text style={formStyles.muted}>
              رقم العملية <Text style={formStyles.num}>{order.payment_reference}</Text>. هنأكّد أول ما نلاقيه، وهتلاقي
              الحالة اتغيّرت هنا.
            </Text>
          </Card>
        ) : null}

        {order.status !== 'cancelled' ? <Steps order={order} /> : null}

        <ReturnsCard order={order} />

        <Card>
          <CardTitle>المنتجات</CardTitle>
          {order.order_items.map((i) => (
            <View key={i.id} style={styles.line}>
              <View style={styles.flex}>
                <Text style={styles.lineName}>{i.product_name_ar}</Text>
                {i.options_ar ? <Text style={formStyles.muted}>{i.options_ar}</Text> : null}
              </View>
              <Text style={styles.lineQty}>×{i.qty}</Text>
              <Text style={styles.linePrice}>{money(i.line_total_egp ?? i.unit_price_egp * i.qty)}</Text>
            </View>
          ))}
          <View style={styles.sep} />
          <SumRow label="المنتجات" value={money(order.subtotal_egp)} />
          <SumRow label="الشحن" value={money(order.shipping_fee_egp)} />
          {order.service_fee_egp > 0 ? <SumRow label="رسوم الخدمة" value={money(order.service_fee_egp)} /> : null}
          <SumRow label="الإجمالي" value={money(order.total_egp)} big />
        </Card>

        <Card>
          <CardTitle>التوصيل لـ</CardTitle>
          <Text style={formStyles.text}>
            {a.recipient_name} · <Text style={formStyles.num}>{a.phone}</Text>
          </Text>
          <Text style={formStyles.muted}>
            {[a.governorate_ar, a.area, a.street, a.building && `عمارة ${a.building}`].filter(Boolean).join('، ')}
          </Text>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ReturnsCard({ order }: { order: MyOrder }) {
  const policy = useReturnPolicy();
  const deadline = returnDeadline(order, policy.data);
  const left = Object.values(returnableQty(order)).reduce((a, b) => a + b, 0);
  const open = openReturn(order);
  const returns = [...(order.order_returns ?? [])].sort((a, b) => b.requested_at.localeCompare(a.requested_at));
  const canAsk = !!deadline && left > 0 && !open;

  if (returns.length === 0 && !canAsk) return null;

  return (
    <Card>
      <CardTitle>الإرجاع</CardTitle>
      {returns.map((r, i) => (
        <ReturnRow key={r.id} ret={r} order={order} last={i === returns.length - 1 && !canAsk} />
      ))}
      {canAsk ? (
        <>
          <Text style={formStyles.muted}>
            تقدر ترجّع لحد{' '}
            {deadline.toLocaleDateString('ar-EG', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
            . لو المنتج فيه مشكلة فلوسك كلها بترجع، ولو غيّرت رأيك بنخصم {money(policy.data?.changed_mind_fee_egp ?? 0)}{' '}
            شحن المرتجع.
          </Text>
          <PrimaryButton
            label="رجّع منتج"
            variant="outline"
            onPress={() =>
              router.push({
                pathname: '/return/[orderId]',
                params: { orderId: order.id },
              })
            }
          />
        </>
      ) : null}
    </Card>
  );
}

function ReturnRow({ ret, order, last }: { ret: MyReturn; order: MyOrder; last: boolean }) {
  const cancel = useCancelReturn();
  const st = RETURN_STATUS_AR[ret.status];
  const names = new Map(order.order_items.map((i) => [i.id, i.product_name_ar]));

  const askCancel = () =>
    Alert.alert('تلغي طلب المرتجع؟', 'تقدر تطلبه تاني طول ما مدة الإرجاع لسه ما خلصتش.', [
      { text: 'لأ', style: 'cancel' },
      {
        text: 'الغيه',
        style: 'destructive',
        onPress: () => cancel.mutate(ret.id),
      },
    ]);

  return (
    <View style={[styles.ret, last && styles.retLast]}>
      <View style={styles.retHead}>
        <Text style={styles.retCode}>{ret.code}</Text>
        <View style={[styles.retPill, styles[`tone_${st.tone}`]]}>
          <Text style={styles.retPillText}>{st.label}</Text>
        </View>
      </View>
      {ret.order_return_items.map((l) => (
        <Text key={l.order_item_id} style={formStyles.text}>
          {names.get(l.order_item_id) ?? 'منتج'} <Text style={formStyles.num}>×{l.qty}</Text>
        </Text>
      ))}
      <Text style={formStyles.muted}>{RETURN_REASON_AR[ret.reason]}</Text>
      <SumRow label={ret.status === 'refunded' ? 'رجعلك' : 'هيرجعلك'} value={money(ret.refund_egp)} />
      <Text style={formStyles.muted}>
        على {REFUND_METHOD_AR[ret.refund_method]} <Text style={formStyles.num}>{ret.refund_to}</Text>
      </Text>
      {ret.status === 'approved' && ret.pickup_tracking ? (
        <Text style={formStyles.muted}>
          المندوب: {ret.pickup_courier} <Text style={formStyles.num}>{ret.pickup_tracking}</Text>
        </Text>
      ) : null}
      {ret.status === 'approved' ? (
        <Text style={formStyles.muted}>جهّز المنتج في علبته، والمندوب هيكلّمك قبل ما ييجي.</Text>
      ) : null}
      {ret.reject_reason ? <Notice tone="error">سبب الرفض: {ret.reject_reason}</Notice> : null}
      {ret.status === 'requested' ? (
        <PrimaryButton label="الغي طلب المرتجع" variant="danger" onPress={askCancel} busy={cancel.isPending} />
      ) : null}
      {cancel.isError ? <Notice tone="error">{errorText(cancel.error)}</Notice> : null}
    </View>
  );
}

function useCountdown(due: string | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (!due) return null;
  const mins = Math.max(0, Math.ceil((new Date(due).getTime() - now) / 60_000));
  if (mins <= 0) return 'المهلة خلصت';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (!h) return `فاضل ${m} دقيقة`;
  return m ? `فاضل ${h} ساعة و${m} دقيقة` : `فاضل ${h} ساعة`;
}

function PayCard({ order }: { order: MyOrder }) {
  const options = usePaymentOptions();
  const submit = useSubmitReference();
  const cancel = useCancelOrder();
  const [ref, setRef] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const left = useCountdown(order.payment_due_at);
  const payTo = options.data?.methods.find((m) => m.method === order.payment_method)?.pay_to;

  const copy = async (label: string, text: string) => {
    if (await copyText(text)) {
      setCopied(label);
      setTimeout(() => setCopied(null), 1500);
    }
  };

  const send = () => {
    const value = ref.replace(/\s/g, '').toUpperCase();
    if (!REF_RE.test(value)) return setErr('رقم العملية من 6 لـ 40 حرف أو رقم، زي ما هو في رسالة التحويل');
    setErr(null);
    submit.mutate({ orderId: order.id, reference: value });
  };

  const askCancel = () =>
    Alert.alert('تلغي الطلب؟', 'المنتجات هترجع للمخزون.', [
      { text: 'لأ', style: 'cancel' },
      {
        text: 'الغي الطلب',
        style: 'destructive',
        onPress: () => cancel.mutate(order.id),
      },
    ]);

  return (
    <Card>
      <CardTitle>حوّل المبلغ</CardTitle>
      {order.payment_rejected_reason ? (
        <Notice tone="error">رقم العملية اللي بعته اترفض: {order.payment_rejected_reason}</Notice>
      ) : null}
      <CopyRow
        label="المبلغ"
        value={String(order.total_egp)}
        shown={money(order.total_egp)}
        copied={copied}
        onCopy={copy}
      />
      <CopyRow
        label={METHOD_AR[order.payment_method] ?? order.payment_method}
        value={payTo ?? ''}
        shown={payTo ?? '…'}
        copied={copied}
        onCopy={copy}
      />
      {left ? (
        <View style={styles.timer}>
          <Icon name="clock" size={16} color={colors.earnText} />
          <Text style={styles.timerText}>{left} · لو التحويل ما وصلش الطلب بيتلغي لوحده</Text>
        </View>
      ) : null}
      <Field
        label="رقم العملية بعد ما تحوّل"
        value={ref}
        onChangeText={setRef}
        ltr
        autoCapitalize="characters"
        placeholder="مكتوب في رسالة التحويل"
        error={err ?? (submit.isError ? errorText(submit.error) : null)}
      />
      <PrimaryButton label="ابعت رقم العملية" onPress={send} busy={submit.isPending} />
      <PrimaryButton label="الغي الطلب" variant="danger" onPress={askCancel} busy={cancel.isPending} />
      {cancel.isError ? <Notice tone="error">{errorText(cancel.error)}</Notice> : null}
    </Card>
  );
}

function CopyRow({
  label,
  value,
  shown,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  shown: string;
  copied: string | null;
  onCopy: (label: string, value: string) => void;
}) {
  return (
    <View style={styles.copyRow}>
      <Text style={formStyles.muted}>{label}</Text>
      <Pressable onPress={() => value && onCopy(label, value)} style={styles.copyBtn} accessibilityRole="button">
        <Text style={styles.copyValue}>{shown}</Text>
        <Icon name={copied === label ? 'check' : 'copy'} size={16} color={colors.accentText} />
      </Pressable>
    </View>
  );
}

function Steps({ order }: { order: MyOrder }) {
  const paid = order.payment_status === 'paid';
  const steps = [
    { label: 'الطلب اتسجّل', done: true },
    { label: 'الدفع اتأكد', done: paid },
    {
      label: 'بيتجهز',
      done: paid && ['processing', 'shipped', 'delivered'].includes(order.status),
    },
    {
      label: order.tracking_number ? `اتشحن · ${order.courier_name} ${order.tracking_number}` : 'اتشحن',
      done: ['shipped', 'delivered'].includes(order.status),
    },
    { label: 'اتسلّم', done: order.status === 'delivered' },
  ];
  return (
    <Card>
      <CardTitle>المراحل</CardTitle>
      {steps.map((s) => (
        <View key={s.label} style={styles.step}>
          <View style={[styles.dot, s.done && styles.dotOn]} />
          <Text style={[formStyles.text, !s.done && { color: colors.inkMuted }]}>{s.label}</Text>
        </View>
      ))}
      {order.delivery_days_min && order.status !== 'delivered' ? (
        <Text style={formStyles.muted}>
          التوصيل خلال {order.delivery_days_min}–{order.delivery_days_max} أيام من تأكيد الدفع.
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stage: { borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14 },
  tone_violet: { backgroundColor: colors.violetSoft },
  tone_orange: { backgroundColor: colors.orangeSoft },
  tone_green: { backgroundColor: '#E3F6EA' },
  tone_red: { backgroundColor: '#FDE7E5' },
  stageText: {
    fontFamily: fonts.extrabold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'right',
  },
  line: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  lineName: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.ink,
    textAlign: 'right',
  },
  lineQty: {
    fontFamily: fonts.latinMedium,
    fontSize: 13,
    color: colors.inkMuted,
  },
  linePrice: {
    fontFamily: fonts.latinSemibold,
    fontSize: 13.5,
    color: colors.ink,
    minWidth: 80,
    textAlign: 'left',
  },
  sep: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
  copyRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  copyValue: { fontFamily: fonts.latinBold, fontSize: 15, color: colors.ink },
  timer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.orangeSoft,
    borderRadius: 10,
    padding: 10,
  },
  timerText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.ink,
    textAlign: 'right',
  },
  step: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.border,
  },
  dotOn: { backgroundColor: colors.violet },
  ret: {
    gap: 6,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  retLast: { borderBottomWidth: 0, paddingBottom: 0 },
  retHead: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  retCode: { fontFamily: fonts.latinBold, fontSize: 14, color: colors.ink },
  retPill: {
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    flexShrink: 1,
  },
  retPillText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink,
    textAlign: 'right',
  },
});
