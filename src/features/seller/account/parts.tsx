import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Switch } from '@/components/ui/Switch';
import { SD } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

/** `.card3.pr` with a heading and optional trailing link. */
export function PrCard({
  title,
  cap,
  link,
  children,
}: {
  title: string;
  cap?: string;
  link?: { label: string; onPress: () => void };
  children: ReactNode;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.h3}>
        <Text style={styles.h3Text}>{title}</Text>
        {link ? (
          <Pressable onPress={link.onPress} hitSlop={8} style={styles.lnk} accessibilityRole="button">
            <Text style={styles.lnkText}>{link.label}</Text>
            <Icon name="fwd" size={14} color={SD.accent} strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>
      {cap ? <Text style={styles.cap}>{cap}</Text> : null}
      {children}
    </View>
  );
}

/** `.pr-row`: label · value · extra · chevron (only when pressable). */
export function PrRow({
  label,
  value,
  extra,
  muted,
  latin,
  onPress,
}: {
  label: string;
  value: string;
  extra?: ReactNode;
  muted?: boolean;
  latin?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Text style={styles.lab}>{label}</Text>
      <Text style={[styles.val, latin && styles.latin, muted && styles.muted]} numberOfLines={1}>
        {value}
      </Text>
      {extra}
      {onPress ? <Icon name="fwd" size={16} color={SD.muted} strokeWidth={2} /> : null}
    </Pressable>
  );
}

/** `.pr-tog`: title + hint with an orange switch. */
export function PrToggle({
  label,
  hint,
  on,
  last,
  onToggle,
}: {
  label: string;
  hint?: string;
  on: boolean;
  last?: boolean;
  onToggle: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        void Haptics.selectionAsync();
        onToggle();
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      style={[styles.tog, last && styles.togLast]}>
      <View style={styles.togText}>
        <Text style={styles.togLabel}>{label}</Text>
        {hint ? <Text style={styles.togHint}>{hint}</Text> : null}
      </View>
      <Switch on={on} color={colors.orange} />
    </Pressable>
  );
}

export function VerifiedBadge() {
  return (
    <View style={styles.vbadge}>
      <Icon name="check" size={11} color="#62E39F" strokeWidth={2.6} />
      <Text style={styles.vbadgeText}>متأكد</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 12,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  h3: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  h3Text: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
  },
  lnk: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 2,
  },
  lnkText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.accent,
  },
  cap: {
    marginTop: 2,
    marginBottom: 6,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  pressed: {
    opacity: 0.7,
  },
  lab: {
    width: 96,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: SD.muted,
    textAlign: 'right',
  },
  val: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: SD.ink,
    textAlign: 'right',
  },
  latin: {
    fontFamily: fonts.latinSemibold,
  },
  muted: {
    color: SD.muted,
  },
  tog: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  togLast: {
    borderBottomWidth: 0,
  },
  togText: {
    flex: 1,
  },
  togLabel: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: SD.ink,
    textAlign: 'right',
  },
  togHint: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: SD.muted,
    textAlign: 'right',
  },
  vbadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 1,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: '#0E3222',
  },
  vbadgeText: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
    lineHeight: 16,
    color: '#62E39F',
  },
});
