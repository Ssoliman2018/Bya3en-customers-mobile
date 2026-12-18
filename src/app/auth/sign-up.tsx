import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';

import { Field, formStyles, Notice, PrimaryButton, ScreenHeader } from '@/components/ui/Form';
import { signUp } from '@/features/account/api';
import { errorText } from '@/features/account/errors';
import { goNext } from '@/features/account/next';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function SignUpScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!EMAIL_RE.test(email.trim())) return setError('اكتب بريد إلكتروني صحيح');
    if (password.length < 8) return setError('كلمة السر 8 حروف على الأقل');
    if (password !== confirm) return setError('كلمتين السر مش زي بعض');
    setBusy(true);
    setError(null);
    try {
      const { needsCode } = await signUp(email, password);
      if (needsCode) {
        router.replace({ pathname: '/auth/verify', params: { email: email.trim().toLowerCase(), next: next ?? '' } });
      } else {
        router.replace({ pathname: '/profile', params: { next: next ?? '' } });
      }
    } catch (e) {
      if ((e as { message?: string }).message === 'user_already_exists') {
        router.replace({ pathname: '/auth/sign-in', params: { email: email.trim(), next: next ?? '' } });
        return;
      }
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={formStyles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title="حساب جديد" subtitle="هنبعتلك كود على بريدك تأكّده بيه" />
      <ScrollView contentContainerStyle={formStyles.content} keyboardShouldPersistTaps="handled">
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Field
          label="البريد الإلكتروني"
          value={email}
          onChangeText={setEmail}
          ltr
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          placeholder="name@example.com"
        />
        <Field
          label="كلمة السر"
          hint="8 حروف على الأقل"
          value={password}
          onChangeText={setPassword}
          ltr
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <Field
          label="اكتب كلمة السر تاني"
          value={confirm}
          onChangeText={setConfirm}
          ltr
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          onSubmitEditing={submit}
        />
        <PrimaryButton label="اعمل الحساب" onPress={submit} busy={busy} />
        <Pressable onPress={() => goNext(`/auth/sign-in?next=${encodeURIComponent(next ?? '')}`)} accessibilityRole="link">
          <Text style={formStyles.link}>عندك حساب؟ سجّل دخول</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
