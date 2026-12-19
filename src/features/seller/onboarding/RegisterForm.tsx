import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { useSession } from '@/features/account/session';
import { type RegisterInput, RegisterError, useRegisterAffiliate } from '@/features/seller/api';
import {
  GOVERNORATES,
  PAYOUT_METHODS,
  type PayoutMethod,
  REGISTER_PAYOUT_METHODS,
  type SellerProfile,
} from '@/store/seller';
import { colors, fonts } from '@/theme';

import { EarnButton, OB, ObFoot, ObTop } from './parts';

const PHONE_RE = /^01[0125]\d{8}$/;
const INSTAPAY_RE = /^[a-z0-9._-]{2,40}@instapay$/i;
const DEMO = { name: 'أحمد محمود', phone: '01012345482' };

/** Wallet: an Egyptian mobile number. InstaPay: name@instapay, or the mobile number linked to it. */
function accountOk(method: PayoutMethod, account: string) {
  const a = account.trim();
  if (method === 'vf') return PHONE_RE.test(a);
  return INSTAPAY_RE.test(a) || PHONE_RE.test(a);
}

type Props = {
  steps: number;
  onBack: () => void;
  onDone: (profile: SellerProfile) => void;
};

export function RegisterForm({ steps, onBack, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const register = useRegisterAffiliate();
  const session = useSession();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gov, setGov] = useState(GOVERNORATES[0]);
  const [pay, setPay] = useState<PayoutMethod>('vf');
  const [account, setAccount] = useState('');
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);
  const [focus, setFocus] = useState<'name' | 'phone' | 'account' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const nameOk = name.trim().length >= 3;
  const phoneOk = PHONE_RE.test(phone);
  // The wallet is usually the same number: use the phone when the field is left empty.
  const payAccount = account.trim() || (pay === 'vf' ? phone : '');
  const acctOk = accountOk(pay, payAccount);
  const canSubmit = nameOk && phoneOk && acctOk && agree;

  const showToast = (msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  const fillDemo = () => {
    void Haptics.selectionAsync();
    setName(DEMO.name);
    setPhone(DEMO.phone);
    setAgree(true);
  };

  const submit = () => {
    if (!session) {
      // An affiliate belongs to an account: sign in (or sign up) first, then come back here.
      router.push({
        pathname: '/auth/sign-in',
        params: { next: '/seller/onboarding' },
      });
      return;
    }
    if (!canSubmit) {
      setTouched(true);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      if (!agree && nameOk && phoneOk && acctOk) showToast('لازم توافق على الشروط الأول');
      return;
    }
    const input: RegisterInput = {
      name,
      phone,
      governorate: gov,
      payoutMethod: pay,
      payoutAccount: payAccount,
    };
    register.mutate(input, {
      onSuccess: (profile) => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onDone(profile);
      },
      onError: (err) => showToast(err instanceof RegisterError ? err.message : 'حصلت مشكلة في التسجيل، جرّب تاني.'),
    });
  };

  const nameErr = touched && !nameOk;
  const phoneErr = touched && !phoneOk;
  const acctErr = touched && !acctOk;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + 8 }}>
        <ObTop filled={steps} total={steps} onBack={onBack} />
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={styles.h2}>سجّل كبيّاع</Text>
        <Text style={styles.lead}>
          {session
            ? `بيانات بسيطة عشان نحوّلك أرباحك. حساب البيّاع هيبقى على حسابك ${session.user.email ?? ''}.`
            : 'حساب البيّاع بيبقى على حسابك في بياعين. سجّل دخولك أو اعمل حساب الأول، وبعدها كمّل هنا.'}
        </Text>

        <Pressable onPress={fillDemo} style={styles.demo} hitSlop={6} accessibilityRole="button">
          <Icon name="sparkle" size={14} color={OB.accent} strokeWidth={2} />
          <Text style={styles.demoText}>املأ ببيانات تجريبية</Text>
        </Pressable>

        <View style={styles.fld}>
          <Text style={styles.label}>الاسم بالكامل</Text>
          <View style={[styles.bx, focus === 'name' && styles.bxFocus, nameErr && styles.bxErr]}>
            <TextInput
              value={name}
              onChangeText={setName}
              onFocus={() => setFocus('name')}
              onBlur={() => setFocus(null)}
              placeholder="زي ما هو في البطاقة"
              placeholderTextColor={OB.hint}
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              maxLength={80}
              style={styles.input}
            />
          </View>
        </View>

        <View style={styles.fld}>
          <Text style={styles.label}>رقم الموبايل</Text>
          <View style={[styles.bx, focus === 'phone' && styles.bxFocus, phoneErr && styles.bxErr]}>
            <TextInput
              value={phone}
              onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 11))}
              onFocus={() => setFocus('phone')}
              onBlur={() => setFocus(null)}
              placeholder="01X XXXX XXXX"
              placeholderTextColor={OB.hint}
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
              autoComplete="tel"
              maxLength={11}
              style={[styles.input, styles.inputLtr]}
            />
          </View>
          <Text style={[styles.hint, phoneErr && styles.hintErr]}>
            {phoneErr
              ? 'اكتب رقم مصري صحيح من 11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015'
              : 'هنستخدمه للتواصل معاك. التأكيد بكود SMS قريب.'}
          </Text>
        </View>

        <View style={styles.fld}>
          <Text style={styles.label}>المحافظة</Text>
          <View style={styles.gov}>
            {GOVERNORATES.map((g) => {
              const on = gov === g;
              return (
                <Pressable
                  key={g}
                  onPress={() => setGov(g)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={[styles.govChip, on && styles.govChipOn]}>
                  <Text style={[styles.govText, on && styles.govTextOn]}>{g}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.fld}>
          <Text style={styles.label}>هتسحب أرباحك إزاي؟</Text>
          <View style={styles.paym}>
            {REGISTER_PAYOUT_METHODS.map((k) => {
              const m = PAYOUT_METHODS[k];
              const on = pay === k;
              return (
                <Pressable
                  key={k}
                  onPress={() => setPay(k)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={[styles.payBtn, on && styles.payBtnOn]}>
                  <View style={[styles.payLogo, { backgroundColor: m.bg }]}>
                    <Text style={styles.payLogoText}>{m.logo}</Text>
                  </View>
                  <Text style={styles.payName}>{m.name}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={[styles.bx, styles.mt8, focus === 'account' && styles.bxFocus, acctErr && styles.bxErr]}>
            <TextInput
              value={account}
              onChangeText={setAccount}
              onFocus={() => setFocus('account')}
              onBlur={() => setFocus(null)}
              placeholder={
                pay === 'vf' ? `رقم المحفظة${phoneOk ? ` (${phone})` : ''}` : 'name@instapay أو رقم الموبايل'
              }
              placeholderTextColor={OB.hint}
              keyboardType={pay === 'vf' ? 'phone-pad' : 'email-address'}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={60}
              style={[styles.input, styles.inputLtr]}
            />
          </View>
          <Text style={[styles.hint, acctErr && styles.hintErr]}>
            {acctErr
              ? pay === 'vf'
                ? 'اكتب رقم محفظة صحيح من 11 رقم'
                : 'اكتب عنوان إنستاباي زي name@instapay أو رقم الموبايل المربوط بيه'
              : pay === 'vf'
                ? 'لو سبتها فاضية هنستخدم رقم موبايلك. تقدر تغيّرها بعدين من حسابك.'
                : 'العمولات هتتحوّل على العنوان ده. تقدر تغيّره بعدين من حسابك.'}
          </Text>
        </View>

        <Pressable
          onPress={() => setAgree((a) => !a)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agree }}
          style={styles.check}>
          <View style={[styles.checkBox, agree && styles.checkBoxOn]}>
            {agree ? <Icon name="check" size={14} color="#FFFFFF" strokeWidth={3} /> : null}
          </View>
          <Text style={styles.checkText}>موافق على شروط برنامج البيّاعين وسياسة العمولات (نسخة تجريبية)</Text>
        </Pressable>
      </ScrollView>

      {toast ? (
        <Animated.View entering={FadeInDown.duration(200)} exiting={FadeOutDown.duration(200)} style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </Animated.View>
      ) : null}

      <ObFoot bottom={insets.bottom}>
        <EarnButton
          label={session ? 'فعّل حساب البيّاع' : 'سجّل دخولك وكمّل'}
          icon="coins"
          onPress={submit}
          dimmed={!!session && !canSubmit}
          loading={register.isPending}
        />
      </ObFoot>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  form: {
    paddingTop: 8,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  h2: {
    marginTop: 4,
    marginBottom: 4,
    fontFamily: fonts.extrabold,
    fontSize: 24,
    lineHeight: 34,
    color: '#FFFFFF',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  lead: {
    marginBottom: 14,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 21,
    color: OB.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  demo: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  demoText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: OB.accent,
  },
  fld: {
    marginBottom: 12,
  },
  label: {
    marginBottom: 6,
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    color: OB.label,
    textAlign: 'right',
  },
  bx: {
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: OB.lineStrong,
    backgroundColor: OB.field,
    justifyContent: 'center',
  },
  bxFocus: {
    borderColor: OB.focus,
  },
  bxErr: {
    borderColor: OB.error,
  },
  input: {
    padding: 0,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: '#FFFFFF',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  inputLtr: {
    fontFamily: fonts.latinMedium,
    writingDirection: 'ltr',
  },
  hint: {
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: OB.hint,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  hintErr: {
    color: OB.error,
  },
  gov: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 6,
  },
  govChip: {
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: OB.line,
    backgroundColor: OB.field,
    justifyContent: 'center',
  },
  govChipOn: {
    borderColor: colors.orange,
    backgroundColor: 'rgba(255,138,0,0.14)',
  },
  govText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: OB.label,
  },
  govTextOn: {
    color: OB.earn,
  },
  mt8: {
    marginTop: 8,
  },
  paym: {
    flexDirection: 'row-reverse',
    gap: 6,
  },
  payBtn: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: OB.line,
    backgroundColor: OB.field,
  },
  payBtnOn: {
    borderColor: colors.orange,
    backgroundColor: 'rgba(255,138,0,0.1)',
  },
  payLogo: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payLogoText: {
    fontFamily: fonts.latinExtrabold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  payName: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 16,
    color: OB.label,
  },
  check: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: OB.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxOn: {
    backgroundColor: colors.violet,
    borderColor: colors.violet,
  },
  checkText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: OB.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  toast: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 110,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#1F2557',
    borderWidth: 1,
    borderColor: OB.line,
  },
  toastText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
