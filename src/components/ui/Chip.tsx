import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

import { Icon, type IconName } from './Icon';

type Props = {
  label: string;
  on?: boolean;
  icon?: IconName;
  trailingIcon?: IconName;
  badge?: number;
  small?: boolean;
  latin?: boolean;
  /** Seller (dark) palette — `.view.dark .chip`. */
  dark?: boolean;
  onPress?: () => void;
};

/** `.chip` from css/mobile.css — pill toggle used in filter bars and sheets. */
export function Chip({ label, on, icon, trailingIcon, badge, small, latin, dark, onPress }: Props) {
  const tint = dark ? (on ? '#FFB04D' : '#F4F2FF') : on ? colors.accentText : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      style={({ pressed }) => [
        styles.chip,
        small && styles.small,
        dark && styles.dark,
        on && (dark ? styles.darkOn : styles.on),
        pressed && styles.pressed,
      ]}>
      {icon ? <Icon name={icon} size={16} color={tint} /> : null}
      <Text style={[styles.text, small && styles.textSmall, latin && styles.latin, { color: tint }]}>{label}</Text>
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
      {trailingIcon ? <Icon name={trailingIcon} size={16} color={tint} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface200,
  },
  small: {
    height: 32,
    paddingHorizontal: 12,
  },
  on: {
    backgroundColor: colors.violetSoft,
    borderColor: colors.violet,
  },
  dark: {
    backgroundColor: '#151A45',
    borderColor: '#2B3270',
  },
  darkOn: {
    backgroundColor: 'rgba(255,138,0,0.14)',
    borderColor: colors.orange,
  },
  pressed: {
    opacity: 0.85,
  },
  text: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    writingDirection: 'rtl',
  },
  textSmall: {
    fontSize: 12,
  },
  latin: {
    fontFamily: fonts.latinSemibold,
  },
  badge: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 999,
    backgroundColor: colors.violet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: fonts.latinBold,
    fontSize: 10,
    lineHeight: 18,
    color: '#FFFFFF',
  },
});
