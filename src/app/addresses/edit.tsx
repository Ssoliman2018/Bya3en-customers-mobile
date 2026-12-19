import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Field, formStyles, Notice, PrimaryButton, ScreenHeader } from '@/components/ui/Form';
import { Icon } from '@/components/ui/Icon';
import {
  type Address,
  normalizePhone,
  PHONE_RE,
  useAddresses,
  useGovernorates,
  useProfile,
  useSaveAddress,
} from '@/features/account/api';
import { errorText } from '@/features/account/errors';
import { useCheckoutStore } from '@/store/checkout';
import { colors, fonts, radius } from '@/theme';

export default function EditAddressScreen() {
  const { id, pick } = useLocalSearchParams<{ id?: string; pick?: string }>();
  const addresses = useAddresses();
  const profile = useProfile();

  if (addresses.isPending || profile.isPending) {
    return (
      <View style={formStyles.screen}>
        <ScreenHeader title="العنوان" />
        <View style={formStyles.center}>
          <ActivityIndicator color={colors.violet} />
        </View>
      </View>
    );
  }

  const existing = id ? (addresses.data?.find((a) => a.id === id) ?? null) : null;
  return (
    <AddressForm
      existing={existing}
      pick={!!pick}
      defaults={{ name: profile.data?.full_name ?? '', phone: profile.data?.phone ?? '' }}
    />
  );
}

type Errors = Partial<Record<'recipient' | 'phone' | 'gov' | 'area' | 'street' | 'building', string>>;

function AddressForm({
  existing,
  pick,
  defaults,
}: {
  existing: Address | null;
  pick: boolean;
  defaults: { name: string; phone: string };
}) {
  const save = useSaveAddress();
  const governorates = useGovernorates();
  const setPicked = useCheckoutStore((s) => s.setAddress);
  const [sheet, setSheet] = useState(false);
  const [f, setF] = useState({
    label: existing?.label ?? 'البيت',
    recipient_name: existing?.recipient_name ?? defaults.name,
    phone: existing?.phone ?? defaults.phone,
    governorate_id: existing?.governorate_id ?? '',
    area: existing?.area ?? '',
    street: existing?.street ?? '',
    building: existing?.building ?? '',
    floor: existing?.floor ?? '',
    apartment: existing?.apartment ?? '',
    landmark: existing?.landmark ?? '',
    is_default: existing?.is_default ?? false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const set = (k: keyof typeof f) => (v: string) => setF((prev) => ({ ...prev, [k]: v }));
  const gov = governorates.data?.find((g) => g.id === f.governorate_id);

  const submit = () => {
    const e: Errors = {};
    if (f.recipient_name.trim().length < 3) e.recipient = 'اسم المستلم (3 حروف على الأقل)';
    if (!PHONE_RE.test(normalizePhone(f.phone))) e.phone = 'رقم موبايل مصري 11 رقم';
    if (!f.governorate_id) e.gov = 'اختار المحافظة';
    if (f.area.trim().length < 2) e.area = 'اكتب المنطقة';
    if (f.street.trim().length < 3) e.street = 'اكتب الشارع';
    if (!f.building.trim()) e.building = 'رقم العمارة أو البيت';
    setErrors(e);
    if (Object.keys(e).length) return;

    save.mutate(
      {
        id: existing?.id,
        input: {
          ...f,
          label: f.label.trim() || 'البيت',
          recipient_name: f.recipient_name.trim(),
          area: f.area.trim(),
          street: f.street.trim(),
          building: f.building.trim(),
        },
      },
      {
        onSuccess: (savedId) => {
          if (pick) setPicked(savedId);
          router.back();
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView style={formStyles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title={existing ? 'تعديل العنوان' : 'عنوان جديد'} fallback="/addresses" />
      <ScrollView contentContainerStyle={formStyles.content} keyboardShouldPersistTaps="handled">
        {save.isError ? <Notice tone="error">{errorText(save.error)}</Notice> : null}
        <Field label="اسم العنوان" value={f.label} onChangeText={set('label')} placeholder="البيت، الشغل…" maxLength={40} />
        <Field label="اسم المستلم" value={f.recipient_name} onChangeText={set('recipient_name')} error={errors.recipient} />
        <Field
          label="موبايل المستلم"
          value={f.phone}
          onChangeText={set('phone')}
          error={errors.phone}
          ltr
          keyboardType="phone-pad"
          placeholder="01xxxxxxxxx"
          maxLength={14}
        />

        <View style={{ gap: 6 }}>
          <Text style={styles.label}>المحافظة</Text>
          <Pressable
            onPress={() => {
              Keyboard.dismiss();
              setSheet((v) => !v);
            }}
            accessibilityRole="button"
            accessibilityState={{ expanded: sheet }}
            style={[styles.select, errors.gov ? styles.selectError : null]}>
            <Text style={[styles.selectText, !gov && { color: colors.borderStrong }]}>
              {gov?.name_ar ?? 'اختار المحافظة'}
            </Text>
            <View style={sheet ? styles.flip : null}>
              <Icon name="down" size={18} color={colors.inkMuted} />
            </View>
          </Pressable>
          {/* Inline list, not a Modal: focusing a field while a Modal is closing crashes RN on iOS. */}
          {sheet ? (
            <ScrollView style={styles.govList} nestedScrollEnabled keyboardShouldPersistTaps="handled">
              {(governorates.data ?? []).map((g) => (
                <Pressable
                  key={g.id}
                  onPress={() => {
                    setF((p) => ({ ...p, governorate_id: g.id }));
                    setSheet(false);
                  }}
                  style={styles.govRow}
                  accessibilityRole="button">
                  <Text style={[styles.govText, g.id === f.governorate_id && { color: colors.accentText }]}>
                    {g.name_ar}
                  </Text>
                  {!g.deliverable ? <Text style={formStyles.muted}>قريباً</Text> : null}
                </Pressable>
              ))}
            </ScrollView>
          ) : null}
          {errors.gov ? <Text style={styles.error}>{errors.gov}</Text> : null}
          {gov && !gov.deliverable ? (
            <Text style={styles.warn}>التوصيل للمحافظة دي لسه مش متاح، تقدر تحفظ العنوان وهنبلغك أول ما يتفتح.</Text>
          ) : null}
        </View>

        <Field label="المنطقة / الحي" value={f.area} onChangeText={set('area')} error={errors.area} maxLength={120} />
        <Field label="الشارع" value={f.street} onChangeText={set('street')} error={errors.street} maxLength={200} />
        <View style={styles.three}>
          <View style={styles.flex}>
            <Field label="عمارة" value={f.building} onChangeText={set('building')} error={errors.building} maxLength={40} />
          </View>
          <View style={styles.flex}>
            <Field label="دور" value={f.floor} onChangeText={set('floor')} maxLength={20} />
          </View>
          <View style={styles.flex}>
            <Field label="شقة" value={f.apartment} onChangeText={set('apartment')} maxLength={20} />
          </View>
        </View>
        <Field
          label="علامة مميزة (اختياري)"
          value={f.landmark}
          onChangeText={set('landmark')}
          placeholder="جنب، قدام…"
          maxLength={200}
        />
        {!existing?.is_default ? (
          <Pressable
            onPress={() => setF((p) => ({ ...p, is_default: !p.is_default }))}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: f.is_default }}
            style={styles.check}>
            <View style={[styles.box, f.is_default && styles.boxOn]}>
              {f.is_default ? <Icon name="check" size={14} color="#FFFFFF" strokeWidth={3} /> : null}
            </View>
            <Text style={formStyles.text}>اجعله العنوان الأساسي</Text>
          </Pressable>
        ) : null}
      </ScrollView>
      <View style={formStyles.footer}>
        <PrimaryButton label="احفظ العنوان" onPress={submit} busy={save.isPending} />
      </View>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 20, color: colors.ink, textAlign: 'right' },
  select: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface200,
    paddingHorizontal: 14,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectError: { borderColor: '#D93025' },
  selectText: { fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  error: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 18, color: '#B3261E', textAlign: 'right' },
  warn: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 18, color: colors.earnText, textAlign: 'right' },
  three: { flexDirection: 'row-reverse', gap: 8 },
  check: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, paddingVertical: 4 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.violet, borderColor: colors.violet },
  flip: { transform: [{ rotate: '180deg' }] },
  govList: {
    maxHeight: 300,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface200,
    paddingHorizontal: 14,
  },
  govRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  govText: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 22, color: colors.ink },
});
