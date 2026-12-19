import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card, formStyles, Notice, PrimaryButton, ScreenHeader } from '@/components/ui/Form';
import { addressLine, useAddresses, useDeleteAddress, useGovernorates } from '@/features/account/api';
import { errorText } from '@/features/account/errors';
import { useCheckoutStore } from '@/store/checkout';
import { colors, fonts } from '@/theme';

/** List of saved addresses. With ?pick=1 (from the checkout) tapping one picks it. */
export default function AddressesScreen() {
  const { pick } = useLocalSearchParams<{ pick?: string }>();
  const addresses = useAddresses();
  const governorates = useGovernorates();
  const remove = useDeleteAddress();
  const setPicked = useCheckoutStore((s) => s.setAddress);
  const govName = (id: string) => governorates.data?.find((g) => g.id === id)?.name_ar ?? '';

  const confirmDelete = (id: string) =>
    Alert.alert('تمسح العنوان ده؟', undefined, [
      { text: 'لأ', style: 'cancel' },
      { text: 'امسح', style: 'destructive', onPress: () => remove.mutate(id) },
    ]);

  return (
    <View style={formStyles.screen}>
      <ScreenHeader title={pick ? 'اختار عنوان التوصيل' : 'عناويني'} fallback="/account" />
      <ScrollView contentContainerStyle={formStyles.content}>
        {remove.isError ? <Notice tone="error">{errorText(remove.error)}</Notice> : null}
        {addresses.isPending ? (
          <ActivityIndicator color={colors.violet} />
        ) : addresses.data?.length ? (
          addresses.data.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => {
                if (pick) {
                  setPicked(a.id);
                  router.back();
                } else {
                  router.push({ pathname: '/addresses/edit', params: { id: a.id } });
                }
              }}
              accessibilityRole="button">
              <Card style={a.is_default ? styles.on : undefined}>
                <View style={styles.top}>
                  <Text style={styles.label}>{a.label}</Text>
                  {a.is_default ? <Text style={styles.badge}>الأساسي</Text> : null}
                </View>
                <Text style={formStyles.text}>
                  {a.recipient_name} · <Text style={formStyles.num}>{a.phone}</Text>
                </Text>
                <Text style={formStyles.muted}>
                  {govName(a.governorate_id)}، {addressLine(a)}
                </Text>
                {!pick ? (
                  <View style={styles.actions}>
                    <Pressable
                      onPress={() => router.push({ pathname: '/addresses/edit', params: { id: a.id } })}
                      hitSlop={6}>
                      <Text style={styles.action}>تعديل</Text>
                    </Pressable>
                    <Pressable onPress={() => confirmDelete(a.id)} hitSlop={6}>
                      <Text style={[styles.action, styles.danger]}>مسح</Text>
                    </Pressable>
                  </View>
                ) : null}
              </Card>
            </Pressable>
          ))
        ) : (
          <Text style={formStyles.muted}>لسه ما ضفتش عناوين.</Text>
        )}
      </ScrollView>
      <View style={formStyles.footer}>
        <PrimaryButton
          label="ضيف عنوان جديد"
          onPress={() => router.push({ pathname: '/addresses/edit', params: pick ? { pick: '1' } : {} })}
          disabled={(addresses.data?.length ?? 0) >= 10}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  on: { borderColor: colors.violet },
  top: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  label: { fontFamily: fonts.extrabold, fontSize: 15, lineHeight: 22, color: colors.ink, textAlign: 'right' },
  badge: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 16,
    color: colors.accentText,
    backgroundColor: colors.violetSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  actions: { flexDirection: 'row-reverse', gap: 20, marginTop: 4 },
  action: { fontFamily: fonts.bold, fontSize: 13.5, lineHeight: 20, color: colors.accentText },
  danger: { color: '#B3261E' },
});
