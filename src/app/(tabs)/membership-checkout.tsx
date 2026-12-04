import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DashedBox } from '@/components/ui/DashedBox';
import { Icon } from '@/components/ui/Icon';
import { dshort, fmt } from '@/features/seller/demo';
import {
  type CheckoutMode,
  PACKAGES,
  TIER_COLORS,
  checkoutQuote,
  packageByTier,
  payMembership,
  promoFor,
  useMembership,
} from '@/features/seller/membership/model';
import { SD, SimTag } from '@/features/seller/ui';
import { payoutAccounts } from '@/features/seller/withdraw';
import { useSellerStore } from '@/store/seller';
import { colors, fonts } from '@/theme';

type Method = 'vf' | 'ip' | 'card' | 'fawry';

const METHODS: { k: Method; label: string; bg: string; tag: string }[] = [
  { k: 'vf', label: 'فودافون كاش', bg: '#E60000', tag: 'VF' },
  { k: 'ip', label: 'إنستاباي', bg: '#5B2C83', tag: 'IP' },
  { k: 'card', label: 'كارت بنكي', bg: '#1F2557', tag: 'CARD' },
  { k: 'fawry', label: 'فوري', bg: '#F4B400', tag: 'FW' },
];

const TITLES: Record<CheckoutMode, string> = { new: 'دفع العضوية', renew: 'تجديد العضوية', upgrade: 'ترقية العضوية' };

/** Prototype `Mco()`: package summary → payment method → promo code → simulated pay. */
export default function MembershipCheckoutScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ pkg?: string; mode?: string }>();
  const m = useMembership();
  const profile = useSellerStore((s) => s.profile);
  const defMethod: Method = profile?.payoutMethod === 'ip' ? 'ip' : 'vf';
  const mode: CheckoutMode = params.mode === 'renew' || params.mode === 'upgrade' ? params.mode : 'new';
  const pkg =
    mode === 'renew'
      ? packageByTier(m.scheduled ?? m.tier)
      : (PACKAGES.find((p) => p.id === params.pkg) ?? packageByTier(m.tier));

  const key = `${mode}:${pkg.id}`;
  const [prevKey, setPrevKey] = useState(key);
  const [method, setMethod] = useState<Method>(defMethod);
  const [draft, setDraft] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  if (key !== prevKey) {
    setPrevKey(key);
    setMethod(defMethod);
    setDraft('');
    setCode('');
    setBusy(false);
  }

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const pr = code ? promoFor(code) : null;
  const promo = pr?.ok && mode !== 'upgrade' ? pr.promo : null;
  const { base, discount, total } = checkoutQuote(m, mode, pkg, promo);
  const [c1] = TIER_COLORS[pkg.tier];
  const accounts = payoutAccounts(profile);
  const hint: Record<Method, string> = {
    vf: `هيوصلك طلب دفع على ${accounts.vf} (تجريبي)`,
    ip: `هيتفتح إنستاباي على ${accounts.ip} (تجريبي)`,
    card: 'كارت ينتهي بـ 4242 (تجريبي)',
    fawry: 'هيطلعلك كود فوري تدفع بيه خلال 48 ساعة (تجريبي)',
  };
  const when =
    mode === 'upgrade'
      ? `من ${m.name}`
      : mode === 'renew'
        ? `من ${m.state === 'expired' ? 'النهارده' : dshort(m.end)}`
        : 'تبدأ النهارده';

  const pick = (k: Method) => {
    void Haptics.selectionAsync();
    setMethod(k);
  };

  const pay = () => {
    if (busy) return;
    setBusy(true);
    timer.current = setTimeout(() => {
      const charge = payMembership(m, mode, pkg, method, promo);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setBusy(false);
      router.replace({ pathname: '/membership-success', params: { inv: charge.id, mode } });
    }, 900);
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.sh, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.navigate('/membership'))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          style={styles.iconbtn}>
          <Icon name="back" size={24} color={SD.ink} strokeWidth={2} />
        </Pressable>
        <View style={styles.flex}>
          <Text style={styles.h1}>{TITLES[mode]}</Text>
          <Text style={styles.sub}>دفع تجريبي · مفيش فلوس حقيقية</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <SimTag />

        <View style={styles.card3}>
          <View style={[styles.cosum, { backgroundImage: `linear-gradient(135deg, ${c1}59, #151A45)` }]}>
            <View style={styles.tn}>
              <Icon name="crown" size={16} color="#FFFFFF" strokeWidth={2} />
              <Text style={styles.tnText}>{pkg.name}</Text>
            </View>
            <Text style={styles.cosumText}>
              <Text style={styles.num}>{pkg.days}</Text> يوم · {when}
            </Text>
          </View>
          <View style={styles.wsum}>
            <SumRow
              label={mode === 'upgrade' ? `فرق ${m.daysLeft} يوم باقيين` : 'سعر الباقة'}
              value={`${fmt(base)} EGP`}
            />
            {discount ? <SumRow label={`خصم ${promo?.code}`} value={`−${fmt(discount)} EGP`} /> : null}
            <SumRow label="الإجمالي" value={`${fmt(total)} EGP`} big />
          </View>
        </View>

        <View style={styles.card3}>
          <Text style={styles.h3}>طريقة الدفع</Text>
          <View style={styles.paym}>
            {METHODS.map((x) => {
              const on = method === x.k;
              return (
                <Pressable
                  key={x.k}
                  onPress={() => pick(x.k)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={[styles.payBtn, on && styles.payBtnOn]}>
                  <View style={[styles.payTag, { backgroundColor: x.bg }]}>
                    <Text style={styles.payTagText}>{x.tag}</Text>
                  </View>
                  <Text style={styles.payLabel}>{x.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[styles.cap, styles.capTop]}>{hint[method]}</Text>
        </View>

        {mode !== 'upgrade' ? (
          <View style={styles.card3}>
            <Text style={styles.h3}>عندك كود خصم؟</Text>
            <View style={styles.pcode}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={() => setCode(draft.trim())}
                placeholder="BAYA3"
                placeholderTextColor={SD.muted}
                autoCapitalize="characters"
                autoCorrect={false}
                returnKeyType="done"
                accessibilityLabel="كود الخصم"
                style={styles.pcodeInput}
              />
              <Pressable
                onPress={() => setCode(draft.trim())}
                style={({ pressed }) => [styles.applyBtn, pressed && styles.pressed]}>
                <Text style={styles.applyText}>طبّق</Text>
              </Pressable>
            </View>
            {pr ? (
              <Text style={[styles.cap, styles.capTop, { color: pr.ok ? '#62E39F' : '#FF8F86' }]}>
                {pr.ok ? `خصم ${pr.promo.pct}% · ${pr.promo.ar}` : pr.why}
              </Text>
            ) : null}
          </View>
        ) : null}

        <DashedBox color={SD.borderStrong} radius={14} strokeWidth={1} style={styles.disc}>
          <Icon name="shield" size={16} color={SD.accent} strokeWidth={2} />
          <Text style={styles.discText}>
            العضوية مابتضمنش دخل أو مبيعات، ومابتغيّرش نسبة العمولة. العمولات اللي كسبتها محفوظة حتى لو العضوية انتهت.
          </Text>
        </DashedBox>
      </ScrollView>

      <View style={[styles.wfoot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Pressable
          onPress={pay}
          disabled={busy}
          style={({ pressed }) => [styles.btn, busy && styles.busy, pressed && styles.pressed]}>
          {busy ? (
            <ActivityIndicator size="small" color={colors.navy} />
          ) : (
            <Icon name="check" size={18} color={colors.navy} strokeWidth={2.4} />
          )}
          <Text style={styles.btnText}>{busy ? 'بيتم الدفع…' : `ادفع ${fmt(total)} EGP (تجريبي)`}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function SumRow({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <View style={[styles.sumRow, big && styles.sumRowBig]}>
      <Text style={[styles.sumLabel, big && styles.sumLabelBig]}>{label}</Text>
      <Text style={[styles.sumValue, big && styles.sumValueBig]}>{value}</Text>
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
  },
  iconbtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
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
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  capTop: {
    marginTop: 8,
  },
  cosum: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 14,
  },
  tn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  tnText: {
    fontFamily: fonts.latinBold,
    fontSize: 18,
    lineHeight: 24,
    color: '#FFFFFF',
  },
  cosumText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: '#C9CBE3',
  },
  wsum: {
    marginTop: 12,
  },
  sumRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  sumRowBig: {
    borderBottomWidth: 0,
  },
  sumLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: SD.muted,
  },
  sumLabelBig: {
    fontFamily: fonts.bold,
    color: SD.ink,
  },
  sumValue: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 20,
    color: SD.ink,
  },
  sumValueBig: {
    fontSize: 20,
    lineHeight: 26,
    color: SD.earn,
  },
  paym: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 6,
  },
  payBtn: {
    width: '48.8%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#2B3270',
    backgroundColor: '#151A45',
  },
  payBtnOn: {
    borderColor: colors.orange,
    backgroundColor: 'rgba(255,138,0,0.1)',
  },
  payTag: {
    minWidth: 30,
    height: 30,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payTagText: {
    fontFamily: fonts.latinBold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  payLabel: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 16,
    color: '#E4E3F5',
  },
  pcode: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  pcodeInput: {
    flex: 1,
    minWidth: 0,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: SD.borderStrong,
    backgroundColor: SD.surface3,
    fontFamily: fonts.latinBold,
    fontSize: 14,
    color: SD.ink,
    textAlign: 'right',
  },
  applyBtn: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SD.violetSoft,
  },
  applyText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: SD.accent,
  },
  disc: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 12,
    marginHorizontal: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  discText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12.5,
    lineHeight: 20,
    color: SD.muted,
    textAlign: 'right',
  },
  wfoot: {
    paddingTop: 10,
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
    backgroundColor: colors.orange,
  },
  busy: {
    opacity: 0.7,
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.navy,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
});
