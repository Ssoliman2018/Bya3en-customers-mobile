import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { type RegisterInput, RegisterError, useRegisterAffiliate } from '@/features/seller/api';
import { GOVERNORATES, PAYOUT_METHODS, type PayoutMethod, type SellerProfile } from '@/store/seller';
import { colors, fonts } from '@/theme';

import { EarnButton, OB, ObFoot, ObTop } from './parts';

const PHONE_RE = /^01[0125]\d{8}$/;
const DEMO = { name: 'أحمد محمود', phone: '01012345482' };

type Props = {
  steps: number;
  onBack: () => void;
  onDone: (profile: SellerProfile) => void;
};

export function RegisterForm({ steps, onBack, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const register = useRegisterAffiliate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gov, setGov] = useState(GOVERNORATES[0]);
  const [pay, setPay] = useState<PayoutMethod>('vf');
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);
  const [focus, setFocus] = useState<'name' | 'phone' | null>(null);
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
  const canSubmit = nameOk && phoneOk && agree;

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
    if (!canSubmit) {
      setTouched(true);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      if (!agree && nameOk && phoneOk) showToast('لازم توافق على الشروط الأول');
      return;
    }
    const input: RegisterInput = { name, phone, governorate: gov, payoutMethod: pay };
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
        <Text style={styles.lead}>بيانات بسيطة عشان نحوّلك أرباحك. (تسجيل تجريبي، مفيش حساب حقيقي بيتعمل)</Text>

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
            {phoneErr ? 'اكتب رقم مصري صحيح من 11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015' : 'هنبعتلك كود تأكيد (تجريبي)'}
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
            {(Object.keys(PAYOUT_METHODS) as PayoutMethod[]).map((k) => {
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
          <Text style={styles.hint}>تقدر تغيّرها بعدين من حسابك</Text>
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
          label="فعّل حساب البيّاع"
          icon="coins"
          onPress={submit}
          dimmed={!canSubmit}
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
