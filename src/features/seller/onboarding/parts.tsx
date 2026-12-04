import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { colors, fonts } from '@/theme';

export const OB = {
  text: '#C9CBE3',
  label: '#E4E3F5',
  hint: '#A7AACB',
  note: '#8E92AD',
  field: '#151A45',
  line: '#2B3270',
  lineStrong: '#666EB0',
  focus: '#00D4FF',
  error: '#FF8F86',
  earn: '#FFB04D',
  accent: '#C09BFF',
} as const;

/** `.ob` background: violet glow top-right, orange glow bottom-left over navy. */
export const obBackground: ViewStyle = {
  flex: 1,
  backgroundColor: colors.navy,
  backgroundImage:
    'radial-gradient(300px 260px at 90% 10%, rgba(122,0,255,0.55), transparent 70%), radial-gradient(260px 240px at 0% 85%, rgba(255,138,0,0.3), transparent 70%)',
};

type TopProps = {
  /** Number of filled bars out of `total`. */
  filled: number;
  total: number;
  onBack: () => void;
  onSkip?: () => void;
};

export function ObTop({ filled, total, onBack, onSkip }: TopProps) {
  return (
    <View style={styles.top}>
      {onSkip ? (
        <Pressable onPress={onSkip} hitSlop={10} accessibilityRole="button">
          <Text style={styles.skip}>تخطّي</Text>
        </Pressable>
      ) : (
        <View style={styles.side} />
      )}
      <View style={styles.prog}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={[styles.bar, i < filled && styles.barOn]} />
        ))}
      </View>
      <Pressable onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="رجوع" style={styles.side}>
        <Icon name="back" size={24} color="#FFFFFF" strokeWidth={2} />
      </Pressable>
    </View>
  );
}

type ButtonProps = {
  label: string;
  icon?: IconName;
  /** Icon sits after the label (e.g. "التالي ‹"); otherwise before it. */
  iconAfter?: boolean;
  onPress: () => void;
  dimmed?: boolean;
  loading?: boolean;
};

export function EarnButton({ label, icon, iconAfter, onPress, dimmed, loading }: ButtonProps) {
  const glyph = icon ? <Icon name={icon} size={20} color={colors.navy} strokeWidth={2} /> : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      style={({ pressed }) => [styles.btn, dimmed && { opacity: 0.55 }, pressed && styles.pressed]}>
      {loading ? (
        <ActivityIndicator color={colors.navy} />
      ) : (
        <>
          {iconAfter ? null : glyph}
          <Text style={styles.btnText}>{label}</Text>
          {iconAfter ? glyph : null}
        </>
      )}
    </Pressable>
  );
}

export function GhostBack({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="السابق"
      style={({ pressed }) => [styles.ghost, pressed && styles.pressed]}>
      <Icon name="back" size={22} color="#FFFFFF" strokeWidth={2} />
    </Pressable>
  );
}

export function ObFoot({ children, bottom }: { children: ReactNode; bottom: number }) {
  return <View style={[styles.foot, { paddingBottom: Math.max(bottom, 12) + 16 }]}>{children}</View>;
}

/** Rich copy: `**bold**` segments render white, the rest muted. */
export function RichText({
  text,
  style,
  boldStyle,
}: {
  text: string;
  style: StyleProp<TextStyle>;
  boldStyle?: StyleProp<TextStyle>;
}) {
  const parts = text.split('**');
  return (
    <Text style={style}>
      {parts.map((part, i) =>
        i % 2 ? (
          <Text key={i} style={[styles.bold, boldStyle]}>
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    minHeight: 40,
  },
  side: {
    minWidth: 32,
    alignItems: 'center',
  },
  skip: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    color: OB.text,
  },
  prog: {
    flexDirection: 'row-reverse',
    gap: 6,
  },
  bar: {
    width: 22,
    height: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  barOn: {
    backgroundColor: colors.orange,
  },
  foot: {
    flexDirection: 'row-reverse',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  btn: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: colors.orange,
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 24,
    color: colors.navy,
  },
  ghost: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  bold: {
    fontFamily: fonts.bold,
    color: '#FFFFFF',
  },
});
