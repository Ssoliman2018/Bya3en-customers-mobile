import { router } from 'expo-router';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { colors, fonts, radius } from '@/theme';

/** Light screen header: back button + title (+ optional subtitle). */
export function ScreenHeader({
  title,
  subtitle,
  fallback = '/',
  back = true,
}: {
  title: string;
  subtitle?: string;
  fallback?: string;
  back?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      {back ? (
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.navigate(fallback as never))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          style={styles.iconBtn}>
          <Icon name="back" size={22} color={colors.ink} strokeWidth={2} />
        </Pressable>
      ) : null}
      <View style={styles.flex}>
        <Text style={styles.h1} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

export function Field({
  label,
  error,
  hint,
  ltr,
  style,
  ...input
}: TextInputProps & { label: string; error?: string | null; hint?: string; ltr?: boolean }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.borderStrong}
        style={[styles.input, ltr ? styles.inputLtr : null, error ? styles.inputError : null, style]}
        {...input}
      />
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  busy,
  disabled,
  variant = 'primary',
  style,
}: {
  label: string;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'outline' | 'danger';
  style?: ViewStyle;
}) {
  const off = disabled || busy;
  return (
    <Pressable
      onPress={off ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      style={({ pressed }) => [
        styles.btn,
        variant === 'outline' && styles.btnOutline,
        variant === 'danger' && styles.btnDanger,
        off && styles.btnOff,
        pressed && !off && styles.btnPressed,
        style,
      ]}>
      {busy ? (
        <ActivityIndicator color={variant === 'primary' ? '#FFFFFF' : colors.violet} />
      ) : (
        <Text
          style={[
            styles.btnText,
            variant === 'outline' && styles.btnTextOutline,
            variant === 'danger' && styles.btnTextDanger,
          ]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.cardTitle}>{children}</Text>;
}

export function SumRow({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, big && styles.rowBig]}>{label}</Text>
      <Text style={[styles.rowValue, big && styles.rowBig]}>{value}</Text>
    </View>
  );
}

export function Notice({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warn' | 'error' }) {
  return (
    <View style={[styles.notice, tone === 'warn' && styles.noticeWarn, tone === 'error' && styles.noticeError]}>
      <Text style={styles.noticeText}>{children}</Text>
    </View>
  );
}

export function Choice({
  label,
  hint,
  selected,
  onPress,
}: {
  label: string;
  hint?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[styles.choice, selected && styles.choiceOn]}>
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
      <View style={styles.flex}>
        <Text style={styles.choiceLabel}>{label}</Text>
        {hint ? <Text style={styles.choiceHint}>{hint}</Text> : null}
      </View>
    </Pressable>
  );
}

export function money(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return `${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} EGP`;
}

export const formStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface100 },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  footer: {
    padding: 16,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface200,
  },
  text: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 22, color: colors.ink, textAlign: 'right' },
  muted: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 20, color: colors.inkMuted, textAlign: 'right' },
  link: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 22, color: colors.accentText, textAlign: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  num: { fontFamily: fonts.latinSemibold },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: colors.surface200,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface100,
  },
  h1: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 30, color: colors.ink, textAlign: 'right' },
  sub: { fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 18, color: colors.inkMuted, textAlign: 'right' },
  field: { gap: 6 },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 20, color: colors.ink, textAlign: 'right' },
  input: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface200,
    paddingHorizontal: 14,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  inputLtr: { textAlign: 'left', writingDirection: 'ltr', fontFamily: fonts.latinMedium },
  inputError: { borderColor: '#D93025' },
  error: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 18, color: '#B3261E', textAlign: 'right' },
  hint: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 18, color: colors.inkMuted, textAlign: 'right' },
  btn: {
    minHeight: 50,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.violet,
    paddingHorizontal: 16,
  },
  btnOutline: { backgroundColor: colors.surface200, borderWidth: 1, borderColor: colors.border },
  btnDanger: { backgroundColor: colors.surface200, borderWidth: 1, borderColor: '#F3A9A3' },
  btnOff: { opacity: 0.5 },
  btnPressed: { opacity: 0.85 },
  btnText: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 22, color: '#FFFFFF' },
  btnTextOutline: { color: colors.ink },
  btnTextDanger: { color: '#B3261E' },
  card: {
    backgroundColor: colors.surface200,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 8,
  },
  cardTitle: { fontFamily: fonts.extrabold, fontSize: 15, lineHeight: 22, color: colors.ink, textAlign: 'right' },
  row: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowLabel: { fontFamily: fonts.medium, fontSize: 13.5, lineHeight: 22, color: colors.inkMuted },
  rowValue: { fontFamily: fonts.latinSemibold, fontSize: 13.5, lineHeight: 22, color: colors.ink },
  rowBig: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.ink },
  notice: { borderRadius: radius.md, padding: 12, backgroundColor: colors.violetSoft },
  noticeWarn: { backgroundColor: colors.orangeSoft },
  noticeError: { backgroundColor: '#FDE7E5' },
  noticeText: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 21, color: colors.ink, textAlign: 'right' },
  choice: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface200,
  },
  choiceOn: { borderColor: colors.violet, backgroundColor: colors.violetSoft },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.violet },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.violet },
  choiceLabel: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 22, color: colors.ink, textAlign: 'right' },
  choiceHint: { fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 19, color: colors.inkMuted, textAlign: 'right' },
});
