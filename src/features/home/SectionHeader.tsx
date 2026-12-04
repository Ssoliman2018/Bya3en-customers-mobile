import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { colors, fonts } from '@/theme';

type Props = {
  title: string;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
};

/** `.sec-h` — title on the start side, optional violet "all" link on the end side. */
export function SectionHeader({ title, icon, actionLabel, onAction }: Props) {
  return (
    <View style={styles.head}>
      <View style={styles.titleRow}>
        {icon ? <Icon name={icon} size={22} color={colors.ink} /> : null}
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {actionLabel ? (
        <Pressable accessibilityRole="button" onPress={onAction} style={styles.all} hitSlop={6}>
          <Text style={styles.allText}>{actionLabel}</Text>
          <Icon name="fwd" size={16} color={colors.accentText} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 28,
    color: colors.ink,
    writingDirection: 'rtl',
  },
  all: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 2,
    minHeight: 40,
    paddingHorizontal: 4,
  },
  allText: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.accentText,
  },
});
