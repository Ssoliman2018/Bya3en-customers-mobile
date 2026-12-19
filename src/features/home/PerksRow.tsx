import { StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { colors, fonts } from '@/theme';

const PERKS: { icon: IconName; label: string }[] = [
  { icon: 'truck', label: 'توصيل لكل المحافظات' },
  { icon: 'cash', label: 'دفع بإنستاباي أو محفظة' },
  { icon: 'ret', label: 'استرجاع خلال 14 يوم' },
];

export function PerksRow() {
  return (
    <View style={styles.section}>
      {PERKS.map((p) => (
        <View key={p.label} style={styles.pk} accessible accessibilityLabel={p.label}>
          <Icon name={p.icon} size={24} color={colors.accentText} />
          <Text style={styles.text}>{p.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    flexDirection: 'row-reverse',
    gap: 8,
    paddingHorizontal: 16,
    marginTop: 24,
  },
  pk: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: colors.surface200,
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  text: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.ink,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
