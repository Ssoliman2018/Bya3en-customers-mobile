import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { fmt } from '@/features/seller/ledger';
import { SD, STATUS } from '@/features/seller/ui';
import {
  PAYOUT_HINT,
  type RequestedWithdrawal,
  WithdrawError,
  payoutAccounts,
  useCancelWithdrawal,
  useRequestWithdrawal,
  useWithdrawals,
} from '@/features/seller/withdraw';
import { PayoutMethodList, WithdrawalRow, WithdrawalStatusBadge } from '@/features/seller/WithdrawParts';
import { PAYOUT_METHODS, type PayoutMethod, useSellerStore } from '@/store/seller';
import { colors, fonts } from '@/theme';

const QUICK = [200, 500, 1000];

/** Prototype `Withdraw()`: amount + method → review sheet → done. */
export default function WithdrawScreen() {
  const insets = useSafeAreaInsets();
  const profile = useSellerStore((s) => s.profile);
  const { ready, available, owed, reqPending, minWithdraw, pending, history } = useWithdrawals();
  const request = useRequestWithdrawal();
  const cancel = useCancelWithdrawal();
  const [amount, setAmount] = useState('');
  // Money goes to the one account on file; it's changed from حسابي.
  const method: PayoutMethod = profile?.payoutMethod ?? 'vf';
  const [reviewing, setReviewing] = useState(false);
  const [done, setDone] = useState<RequestedWithdrawal | null>(null);
  const [toast, showToast] = useToast();
  const scroll = useRef<ScrollViewInstance>(null);

  const accounts = payoutAccounts(profile);
  const amt = Number(amount) || 0;
  const error = !amount
    ? null
    : amt < minWithdraw
      ? `أقل مبلغ للسحب ${fmt(minWithdraw)} EGP`
      : amt > available
        ? `المبلغ أكبر من رصيدك المتاح (${fmt(available)} EGP)`
        : null;
  const hasAccount = !!profile?.payoutAccount;
  const ok = !!amount && !error && !pending && hasAccount && !request.isPending;

  const pickMethod = (m: PayoutMethod) => {
    if (m === method) return;
    void Haptics.selectionAsync();
    showToast('حساب السحب واحد بس. تقدر تغيّره من حسابي.');
  };

  const submit = async () => {
    try {
      const r = await request.mutateAsync(amt);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setReviewing(false);
      setAmount('');
      setDone(r);
      scroll.current?.scrollTo({ y: 0, animated: false });
      showToast('طلب السحب اتبعت');
    } catch (e) {
      setReviewing(false);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showToast(e instanceof WithdrawError ? e.message : 'ما قدرناش نبعت الطلب، جرّب تاني.');
    }
  };

  const cancelPending = async () => {
    if (!pending) return;
    try {
      await cancel.mutateAsync(pending.uuid);
      showToast('اتلغى طلب السحب ورجع المبلغ لرصيدك');
    } catch (e) {
      showToast(e instanceof WithdrawError ? e.message : 'ما قدرناش نلغي الطلب.');
    }
  };

  const leave = (go: () => void) => {
    setDone(null);
    go();
  };
  const back = () => leave(() => (router.canGoBack() ? router.back() : router.navigate('/earnings')));

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.sh, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={back}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          style={styles.iconbtn}>
          <Icon name="back" size={24} color={SD.ink} strokeWidth={2} />
        </Pressable>
        <View style={styles.shText}>
          <Text style={styles.h1}>{done ? 'طلب السحب' : 'اسحب أرباحك'}</Text>
          {done ? null : (
            <Text style={styles.sub}>
              أقل مبلغ <Text style={styles.num}>{fmt(minWithdraw)} EGP</Text> · من غير رسوم
            </Text>
          )}
        </View>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          ref={scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {done ? (
            <View style={styles.card3}>
              <View style={styles.doneHero}>
                <Animated.View entering={ZoomIn.duration(400)} style={styles.ck}>
                  <Icon name="check" size={38} color={SD.bg} strokeWidth={3} />
                </Animated.View>
                <Text style={styles.doneTitle}>طلبك اتبعت!</Text>
                <Text style={styles.doneText}>
                  هنراجعه ونحوّلك <Text style={styles.num}>{fmt(done.amount)} EGP</Text> على{' '}
                  {PAYOUT_METHODS[done.method].name} {PAYOUT_HINT[done.method]}.
                </Text>
              </View>
              <View style={styles.wsum}>
                <SumRow label="رقم الطلب" value={done.code} />
                <View style={styles.sumRow}>
                  <Text style={styles.sumLabel}>الحالة</Text>
                  <WithdrawalStatusBadge status="pending" />
                </View>
                <SumRow label="على" value={done.account} />
                <SumRow label="رصيدك المتاح دلوقتي" value={`${fmt(available)} EGP`} last />
              </View>
              <Text style={styles.cap}>بعد التحويل هتلاقي رقم العملية في سجل السحب.</Text>
              <View style={styles.row2}>
                <Pressable
                  onPress={() => leave(() => router.navigate('/earnings'))}
                  style={({ pressed }) => [styles.btnSm, styles.secondary, pressed && styles.pressed]}>
                  <Text style={[styles.btnText, { color: SD.accent }]}>أرباحي</Text>
                </Pressable>
                <Pressable
                  onPress={() => leave(() => router.navigate('/dashboard'))}
                  style={({ pressed }) => [styles.btnSm, styles.earn, pressed && styles.pressed]}>
                  <Icon name="dash" size={16} color={colors.navy} strokeWidth={2} />
                  <Text style={[styles.btnText, { color: colors.navy }]}>اللوحة</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.wbal}>
                <View>
                  <Text style={styles.wbalLabel}>رصيدك المتاح للسحب</Text>
                  <Text style={styles.wbalAmount}>
                    <Text style={styles.wbalUnit}>EGP </Text>
                    {ready ? fmt(available) : '—'}
                  </Text>
                </View>
                {reqPending ? (
                  <View style={[styles.pendBadge, { backgroundColor: STATUS.pending.bg }]}>
                    <Icon name="clock" size={13} color={STATUS.pending.fg} strokeWidth={2} />
                    <Text style={[styles.pendText, { color: STATUS.pending.fg }]}>
                      <Text style={styles.num}>{fmt(reqPending)}</Text> قيد المراجعة
                    </Text>
                  </View>
                ) : null}
              </View>

              {owed > 0 ? (
                <View style={styles.provnote}>
                  <Text style={styles.provText}>
                    عليك <Text style={styles.num}>{fmt(owed)} EGP</Text> من مرتجع جه بعد سحب قديم، وبيتخصم من عمولاتك
                    الجاية.
                  </Text>
                </View>
              ) : null}

              {pending ? (
                <View style={styles.card3}>
                  <Text style={styles.h3}>عندك طلب سحب بيتراجع</Text>
                  <Text style={styles.cap}>
                    طلب <Text style={styles.num}>{pending.id}</Text> بـ{' '}
                    <Text style={styles.num}>{fmt(pending.amount)} EGP</Text>. تقدر تطلب تاني بعد ما يتحوّل أو تلغيه.
                  </Text>
                  <Pressable
                    disabled={cancel.isPending}
                    onPress={() => void cancelPending()}
                    style={({ pressed }) => [styles.btnSm, styles.secondary, pressed && styles.pressed]}>
                    <Text style={[styles.btnText, { color: SD.accent }]}>
                      {cancel.isPending ? 'بيتلغي…' : 'الغي الطلب'}
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              {!hasAccount ? (
                <View style={styles.provnote}>
                  <Text style={styles.provText}>ضيف رقم محفظة أو حساب إنستاباي من حسابي عشان تقدر تسحب.</Text>
                </View>
              ) : null}

              <View style={styles.card3}>
                <Text style={styles.h3}>المبلغ</Text>
                <View style={[styles.amtbox, error ? styles.amtboxErr : null]}>
                  <TextInput
                    value={amount}
                    onChangeText={(v) => setAmount(v.replace(/[^\d]/g, ''))}
                    placeholder="0"
                    placeholderTextColor={SD.muted}
                    keyboardType="number-pad"
                    accessibilityLabel="مبلغ السحب"
                    style={styles.amtInput}
                  />
                  <Text style={styles.amtUnit}>EGP</Text>
                </View>
                <Text style={[styles.amterr, error ? styles.amterrErr : ok ? styles.amterrOk : null]}>
                  {error ?? (ok ? 'تمام، المبلغ متاح للسحب' : 'اكتب المبلغ أو اختار من تحت')}
                </Text>
                <View style={styles.quick}>
                  {QUICK.map((v) => (
                    <Pressable
                      key={v}
                      disabled={v > available}
                      onPress={() => setAmount(String(v))}
                      style={[styles.quickBtn, v > available && styles.quickOff]}>
                      <Text style={styles.quickText}>{fmt(v)}</Text>
                    </Pressable>
                  ))}
                  <Pressable
                    disabled={!available}
                    onPress={() => setAmount(String(available))}
                    style={[styles.quickBtn, !available && styles.quickOff]}>
                    <Text style={[styles.quickText, styles.quickAll]}>الكل</Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.card3}>
                <Text style={styles.h3}>هتسحب على إيه؟</Text>
                <PayoutMethodList selected={method} accounts={accounts} onSelect={pickMethod} variant="withdraw" />
                <Pressable onPress={() => leave(() => router.navigate('/seller-account'))} hitSlop={8}>
                  <Text style={[styles.cap, { color: SD.accent }]}>غيّر حساب السحب من حسابي</Text>
                </Pressable>
              </View>
            </>
          )}

          <View style={styles.card3}>
            <Text style={styles.h3}>سجل السحب</Text>
            {history.length ? (
              history.map((w, i) => <WithdrawalRow key={w.id} w={w} last={i === history.length - 1} />)
            ) : (
              <Text style={styles.cap}>{ready ? 'لسه ما طلبتش سحب.' : 'بيحمّل…'}</Text>
            )}
          </View>
        </ScrollView>

        {done ? null : (
          <View style={[styles.wfoot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <Pressable
              disabled={!ok}
              onPress={() => setReviewing(true)}
              style={({ pressed }) => [styles.btn, ok ? styles.earn : styles.btnOff, pressed && ok && styles.pressed]}>
              <Icon name="wallet" size={18} color={ok ? colors.navy : SD.muted} strokeWidth={2} />
              <Text style={[styles.btnText, { color: ok ? colors.navy : SD.muted }]}>راجع واطلب السحب</Text>
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>

      <BottomSheet
        dark
        visible={reviewing}
        onClose={() => setReviewing(false)}
        title="راجع طلب السحب"
        headerAction={{ label: 'اقفل', onPress: () => setReviewing(false) }}
        footer={
          <View style={[styles.row2, styles.flex]}>
            <Pressable
              onPress={() => setReviewing(false)}
              style={({ pressed }) => [styles.btn, styles.flex, styles.secondary, pressed && styles.pressed]}>
              <Text style={[styles.btnText, { color: SD.accent }]}>عدّل</Text>
            </Pressable>
            <Pressable
              disabled={request.isPending}
              onPress={() => void submit()}
              style={({ pressed }) => [styles.btn, styles.flex, styles.earn, pressed && styles.pressed]}>
              <Icon name="check" size={18} color={colors.navy} strokeWidth={2.4} />
              <Text style={[styles.btnText, { color: colors.navy }]}>
                {request.isPending ? 'بيتبعت…' : 'أكّد الطلب'}
              </Text>
            </Pressable>
          </View>
        }>
        <View style={styles.wsum}>
          <SumRow label="المبلغ" value={`${fmt(amt)} EGP`} big />
          <SumRow label="الطريقة" value={PAYOUT_METHODS[method].name} arabic />
          <SumRow label="على" value={accounts[method]} />
          <SumRow label="الرسوم" value="0 EGP" />
          <SumRow label="هيوصلك" value={PAYOUT_HINT[method]} arabic last />
        </View>
        <View style={styles.provnote}>
          <Text style={styles.provText}>
            الإدارة بتراجع الطلب قبل التحويل. لو اترفض، المبلغ بيرجع لرصيدك والسبب بيظهر في سجل السحب.
          </Text>
        </View>
      </BottomSheet>
      {toast}
    </View>
  );
}

function SumRow({
  label,
  value,
  big,
  arabic,
  last,
}: {
  label: string;
  value: string;
  big?: boolean;
  arabic?: boolean;
  last?: boolean;
}) {
  return (
    <View style={[styles.sumRow, last && styles.sumRowLast]}>
      <Text style={styles.sumLabel}>{label}</Text>
      <Text style={[styles.sumValue, arabic && styles.sumArabic, big && styles.sumBig]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SD.bg,
  },
  flex: {
    flex: 1,
  },
  sh: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: SD.bg,
  },
  iconbtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shText: {
    flex: 1,
  },
  h1: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 28,
    color: SD.ink,
    textAlign: 'right',
  },
  sub: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: SD.muted,
    textAlign: 'right',
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  content: {
    paddingBottom: 16,
  },
  wbal: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginHorizontal: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundImage: 'linear-gradient(135deg, #2A0A7A, #0B0F2E)',
    boxShadow: '0 0 0 1px rgba(0,212,255,0.3)',
  },
  wbalLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.soft,
    textAlign: 'right',
  },
  wbalAmount: {
    fontFamily: fonts.latinBold,
    fontSize: 26,
    lineHeight: 32,
    color: '#FFFFFF',
    textAlign: 'right',
  },
  wbalUnit: {
    fontSize: 12,
    color: SD.earn,
  },
  pendBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  pendText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 16,
  },
  card3: {
    marginTop: 12,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  h3: {
    marginBottom: 10,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
    textAlign: 'right',
  },
  cap: {
    marginBottom: 12,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  amtbox: {
    height: 64,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: SD.borderStrong,
    backgroundColor: SD.surface3,
  },
  amtboxErr: {
    borderColor: STATUS.cancelled.fg,
  },
  amtInput: {
    flex: 1,
    padding: 0,
    fontFamily: fonts.latinBold,
    fontSize: 28,
    color: SD.ink,
    textAlign: 'right',
  },
  amtUnit: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    color: SD.muted,
  },
  amterr: {
    minHeight: 20,
    marginTop: 6,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  amterrErr: {
    color: STATUS.cancelled.fg,
  },
  amterrOk: {
    color: '#62E39F',
  },
  quick: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginTop: 6,
  },
  quickBtn: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: SD.border,
  },
  quickOff: {
    opacity: 0.4,
  },
  quickText: {
    fontFamily: fonts.latinBold,
    fontSize: 12,
    color: SD.ink,
  },
  quickAll: {
    fontFamily: fonts.bold,
  },
  wfoot: {
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: SD.border,
    backgroundColor: SD.bg,
  },
  btn: {
    height: 52,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
  },
  btnSm: {
    flex: 1,
    height: 44,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
  },
  earn: {
    backgroundColor: colors.orange,
  },
  secondary: {
    backgroundColor: SD.violetSoft,
  },
  btnOff: {
    backgroundColor: SD.surface3,
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  row2: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  doneHero: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  ck: {
    width: 76,
    height: 76,
    marginBottom: 10,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: 'radial-gradient(circle, #62E39F, #1d9e5a)',
    boxShadow: '0 0 40px rgba(98,227,159,0.5)',
  },
  doneTitle: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 30,
    color: SD.ink,
  },
  doneText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: SD.muted,
    textAlign: 'center',
  },
  wsum: {
    marginTop: 14,
    marginBottom: 12,
  },
  sumRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  sumRowLast: {
    borderBottomWidth: 0,
  },
  sumLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: SD.muted,
  },
  sumValue: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 20,
    color: SD.ink,
  },
  sumArabic: {
    fontFamily: fonts.bold,
  },
  sumBig: {
    fontSize: 20,
    lineHeight: 26,
    color: SD.earn,
  },
  provnote: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: SD.surface3,
  },
  provText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
  },
});
