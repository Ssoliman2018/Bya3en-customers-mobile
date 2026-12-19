import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Icon } from '@/components/ui/Icon';
import { SD } from '@/features/seller/ui';
import { GOVERNORATES, PAYOUT_METHODS, type PayoutMethod, REGISTER_PAYOUT_METHODS } from '@/store/seller';
import { colors, fonts } from '@/theme';

type EditProps = {
  visible: boolean;
  name: string;
  governorate: string;
  phone: string;
  onClose: () => void;
  onSave: (v: { name: string; governorate: string }) => void;
};

/** Prototype `pfEditSheet()`. */
export function EditProfileSheet({ visible, name, governorate, phone, onClose, onSave }: EditProps) {
  const [draft, setDraft] = useState({ name, governorate });
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setDraft({ name, governorate });
  }
  const valid = draft.name.trim().split(/\s+/).length >= 2;

  return (
    <BottomSheet
      dark
      visible={visible}
      onClose={onClose}
      title="تعديل البيانات"
      headerAction={{ label: 'اقفل', onPress: onClose }}
      footer={
        <Pressable
          disabled={!valid}
          onPress={() => onSave({ name: draft.name.trim(), governorate: draft.governorate })}
          style={({ pressed }) => [styles.primary, !valid && styles.disabled, pressed && styles.pressed]}>
          <Icon name="check" size={18} color={colors.navy} strokeWidth={2.4} />
          <Text style={styles.primaryText}>احفظ</Text>
        </Pressable>
      }>
      <Text style={styles.label}>الاسم بالكامل</Text>
      <TextInput
        value={draft.name}
        onChangeText={(v) => setDraft((d) => ({ ...d, name: v }))}
        style={styles.input}
        placeholderTextColor={SD.muted}
        autoCorrect={false}
      />
      {!valid ? <Text style={styles.err}>اكتب اسمك الأول واسم العيلة.</Text> : null}

      <Text style={styles.label}>المحافظة</Text>
      <View style={styles.gov}>
        {GOVERNORATES.map((g) => {
          const on = draft.governorate === g;
          return (
            <Pressable
              key={g}
              onPress={() => setDraft((d) => ({ ...d, governorate: g }))}
              style={[styles.govItem, on && styles.govOn]}>
              <Text style={[styles.govText, on && styles.govTextOn]}>{g}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>رقم الموبايل</Text>
      <View style={[styles.input, styles.locked]}>
        <Text style={styles.lockedText}>{phone}</Text>
      </View>
      <Text style={styles.hint}>مش ممكن يتغيّر من هنا · كلّم الدعم</Text>
    </BottomSheet>
  );
}

type PayoutProps = {
  visible: boolean;
  method: PayoutMethod;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSave: (v: { method: PayoutMethod; account: string }) => void;
};

/** Where withdrawals go: one mobile wallet or InstaPay account. */
export function PayoutSheet({ visible, method, busy, error, onClose, onSave }: PayoutProps) {
  const [draft, setDraft] = useState<{ method: PayoutMethod; account: string }>({ method, account: '' });
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setDraft({ method, account: '' });
  }
  const account = draft.account.trim();
  const valid =
    draft.method === 'vf'
      ? /^01[0125]\d{8}$/.test(account.replace(/\D/g, ''))
      : /^01[0125]\d{8}$/.test(account.replace(/\D/g, '')) || /^[a-z0-9._-]{2,40}@instapay$/i.test(account);

  return (
    <BottomSheet
      dark
      visible={visible}
      onClose={onClose}
      title="غيّر حساب السحب"
      headerAction={{ label: 'اقفل', onPress: onClose }}
      footer={
        <Pressable
          disabled={!valid || busy}
          onPress={() => onSave({ method: draft.method, account })}
          style={({ pressed }) => [styles.primary, (!valid || busy) && styles.disabled, pressed && styles.pressed]}>
          <Icon name="check" size={18} color={colors.navy} strokeWidth={2.4} />
          <Text style={styles.primaryText}>{busy ? 'بيتحفظ…' : 'احفظ'}</Text>
        </Pressable>
      }>
      <Text style={styles.label}>الطريقة</Text>
      <View style={styles.gov}>
        {REGISTER_PAYOUT_METHODS.map((m) => {
          const on = draft.method === m;
          return (
            <Pressable
              key={m}
              onPress={() => setDraft((d) => ({ ...d, method: m }))}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={[styles.govItem, on && styles.govOn]}>
              <Text style={[styles.govText, on && styles.govTextOn]}>{PAYOUT_METHODS[m].name}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>{draft.method === 'vf' ? 'رقم المحفظة' : 'رقم أو عنوان إنستاباي'}</Text>
      <TextInput
        value={draft.account}
        onChangeText={(v) => setDraft((d) => ({ ...d, account: v }))}
        placeholder={draft.method === 'vf' ? '01xxxxxxxxx' : 'name@instapay'}
        placeholderTextColor={SD.muted}
        keyboardType={draft.method === 'vf' ? 'phone-pad' : 'email-address'}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
      />
      {error ? <Text style={styles.err}>{error}</Text> : null}
      <View style={[styles.note, { marginTop: 12 }]}>
        <Text style={styles.noteText}>
          الحساب لازم يكون باسمك. أول سحب بعد التغيير بياخد مراجعة زيادة عشان نحمي فلوسك لو حد غيّره من غيرك.
        </Text>
      </View>
    </BottomSheet>
  );
}

/** Prototype `logoutSheet()`. */
export function LogoutSheet({
  visible,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <BottomSheet
      dark
      visible={visible}
      onClose={onClose}
      title="تسجيل الخروج؟"
      headerAction={{ label: 'اقفل', onPress: onClose }}
      footer={
        <View style={styles.footRow}>
          <Pressable onPress={onClose} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
            <Text style={styles.secondaryText}>خليني</Text>
          </Pressable>
          <Pressable onPress={onConfirm} style={({ pressed }) => [styles.danger, pressed && styles.pressed]}>
            <Icon name="out" size={18} color={SD.bg} strokeWidth={2.2} />
            <Text style={styles.dangerText}>اخرج</Text>
          </Pressable>
        </View>
      }>
      <Text style={styles.lead}>هتخرج من حساب البيّاع وترجع لتطبيق التسوّق. لينكاتك وأرباحك هتفضل محفوظة.</Text>
      <View style={styles.note}>
        <Text style={styles.noteText}>تقدر ترجع لحساب البيّاع في أي وقت من زرار «بيع» فوق.</Text>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  label: {
    marginTop: 12,
    marginBottom: 6,
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    color: SD.label,
    textAlign: 'right',
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: SD.border,
    backgroundColor: SD.surface3,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: SD.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  err: {
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: '#FF8F86',
    textAlign: 'right',
  },
  gov: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  govItem: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: SD.border,
    backgroundColor: SD.surface3,
  },
  govOn: {
    borderColor: colors.orange,
    backgroundColor: 'rgba(255,138,0,0.14)',
  },
  govText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
    color: SD.ink,
  },
  govTextOn: {
    color: SD.earn,
  },
  locked: {
    justifyContent: 'center',
    opacity: 0.6,
  },
  lockedText: {
    fontFamily: fonts.latinMedium,
    fontSize: 15,
    color: SD.ink,
    textAlign: 'right',
  },
  hint: {
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  primary: {
    flex: 1,
    height: 50,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: colors.orange,
  },
  primaryText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.navy,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  footRow: {
    flex: 1,
    flexDirection: 'row-reverse',
    gap: 10,
  },
  secondary: {
    flex: 1,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: SD.violetSoft,
  },
  secondaryText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: SD.accent,
  },
  danger: {
    flex: 1,
    height: 50,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: '#FF8F86',
  },
  dangerText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: SD.bg,
  },
  lead: {
    marginBottom: 8,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 22,
    color: SD.soft,
    textAlign: 'right',
  },
  note: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: SD.surface3,
  },
  noteText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 19,
    color: SD.muted,
    textAlign: 'right',
  },
});
