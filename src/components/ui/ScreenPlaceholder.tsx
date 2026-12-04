import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme';

export function ScreenPlaceholder({ title, hint }: { title: string; hint?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.title}>{title}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface100,
    paddingHorizontal: 16,
  },
  title: {
    color: colors.ink,
    fontFamily: fonts.extrabold,
    fontSize: 26,
    lineHeight: 38,
    textAlign: 'right',
  },
  hint: {
    marginTop: 4,
    color: colors.inkMuted,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'right',
  },
});
