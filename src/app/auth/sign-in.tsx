import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { Field, formStyles, Notice, PrimaryButton, ScreenHeader } from '@/components/ui/Form';
import { resendCode, signIn } from '@/features/account/api';
import { errorText } from '@/features/account/errors';
import { goNext } from '@/features/account/next';

export default function SignInScreen() {
  const { next, email: emailParam } = useLocalSearchParams<{ next?: string; email?: string }>();
  const [email, setEmail] = useState(emailParam ?? '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!email.includes('@') || password.length < 6) {
      setError('اكتب بريدك وكلمة السر');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
      goNext(next);
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === 'email_not_confirmed') {
        await resendCode(email).catch(() => undefined);
        router.push({ pathname: '/auth/verify', params: { email, next: next ?? '' } });
      } else {
        setError(errorText(e));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={formStyles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title="تسجيل الدخول" subtitle="عشان تطلب وتتابع طلباتك" />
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
          value={password}
          onChangeText={setPassword}
          ltr
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          onSubmitEditing={submit}
        />
        <PrimaryButton label="دخول" onPress={submit} busy={busy} />
        <View style={{ height: 8 }} />
        <Pressable
          onPress={() => router.replace({ pathname: '/auth/sign-up', params: { next: next ?? '' } })}
          accessibilityRole="link">
          <Text style={formStyles.link}>معندكش حساب؟ اعمل حساب جديد</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
