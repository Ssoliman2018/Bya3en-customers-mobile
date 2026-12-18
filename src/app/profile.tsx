import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { Field, formStyles, Notice, PrimaryButton, ScreenHeader } from '@/components/ui/Form';
import { normalizePhone, PHONE_RE, type Profile, useProfile, useSaveProfile } from '@/features/account/api';
import { errorText } from '@/features/account/errors';
import { goNext } from '@/features/account/next';
import { colors } from '@/theme';

export default function ProfileScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const profile = useProfile();

  if (profile.isPending) {
    return (
      <View style={formStyles.screen}>
        <ScreenHeader title="بياناتك" />
        <View style={formStyles.center}>
          <ActivityIndicator color={colors.violet} />
        </View>
      </View>
    );
  }

  return <ProfileForm initial={profile.data ?? null} next={next} />;
}

function ProfileForm({ initial, next }: { initial: Profile | null; next?: string }) {
  const save = useSaveProfile();
  const [name, setName] = useState(initial?.full_name ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const submit = () => {
    const e: typeof errors = {};
    if (name.trim().length < 3) e.name = 'اكتب اسمك (3 حروف على الأقل)';
    if (!PHONE_RE.test(normalizePhone(phone))) e.phone = 'رقم موبايل مصري 11 رقم يبدأ بـ 01';
    setErrors(e);
    if (e.name || e.phone) return;
    save.mutate(
      { fullName: name, phone, exists: !!initial },
      { onSuccess: () => goNext(next, '/account') },
    );
  };

  return (
    <KeyboardAvoidingView style={formStyles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader
        title={initial ? 'بياناتك' : 'كمّل بياناتك'}
        subtitle="الاسم والموبايل اللي هنتواصل معاك عليهم"
        back={!!initial}
      />
      <ScrollView contentContainerStyle={formStyles.content} keyboardShouldPersistTaps="handled">
        {save.isError ? <Notice tone="error">{errorText(save.error)}</Notice> : null}
        <Field
          label="الاسم"
          value={name}
          onChangeText={setName}
          error={errors.name}
          autoComplete="name"
          textContentType="name"
        />
        <Field
          label="رقم الموبايل"
          value={phone}
          onChangeText={setPhone}
          error={errors.phone}
          ltr
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          placeholder="01xxxxxxxxx"
          maxLength={14}
        />
        <PrimaryButton label="احفظ" onPress={submit} busy={save.isPending} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
