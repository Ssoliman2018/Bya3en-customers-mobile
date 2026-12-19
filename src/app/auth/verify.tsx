import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';

import { Field, formStyles, Notice, PrimaryButton, ScreenHeader } from '@/components/ui/Form';
import { resendCode, verifyEmail } from '@/features/account/api';
import { errorText } from '@/features/account/errors';

const RESEND_SECONDS = 60;

export default function VerifyScreen() {
  const { email = '', next } = useLocalSearchParams<{ email?: string; next?: string }>();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = async () => {
    const token = code.replace(/\D/g, '');
    if (token.length < 6) return setError('اكتب الكود اللي وصلك (6 أرقام)');
    setBusy(true);
    setError(null);
    try {
      await verifyEmail(email, token);
      // Signed in now; the profile screen asks for the name and phone.
      router.replace({ pathname: '/profile', params: { next: next ?? '' } });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError(null);
    try {
      await resendCode(email);
      setInfo('بعتنالك كود جديد');
      setWait(RESEND_SECONDS);
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <KeyboardAvoidingView style={formStyles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title="أكّد بريدك" />
      <ScrollView contentContainerStyle={formStyles.content} keyboardShouldPersistTaps="handled">
        <Text style={formStyles.text}>
          بعتنا كود من 6 أرقام على <Text style={formStyles.num}>{email}</Text>. لو مش لاقيه، بص في الـ Spam.
        </Text>
        {error ? <Notice tone="error">{error}</Notice> : info ? <Notice>{info}</Notice> : null}
        <Field
          label="الكود"
          value={code}
          onChangeText={setCode}
          ltr
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={8}
          onSubmitEditing={submit}
          style={{ fontSize: 22, letterSpacing: 6, textAlign: 'center' }}
        />
        <PrimaryButton label="تأكيد" onPress={submit} busy={busy} />
        <Pressable onPress={wait > 0 ? undefined : resend} accessibilityRole="button" disabled={wait > 0}>
          <Text style={[formStyles.link, wait > 0 && { opacity: 0.5 }]}>
            {wait > 0 ? `ابعت الكود تاني بعد ${wait} ثانية` : 'ابعت الكود تاني'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
