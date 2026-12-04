import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { SD } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

/** Prototype `lockCard()`: a tool that needs a higher membership tier. */
export function LockCard({ need, what, style }: { need: 2 | 3; what: string; style?: ViewStyle }) {
  return (
    <View style={[styles.lockc, style]}>
      <View style={styles.lk}>
        <Icon name="lock" size={18} color="#C09BFF" strokeWidth={2} />
      </View>
      <View style={styles.tx}>
        <Text style={styles.b}>{what}</Text>
        <Text style={styles.span}>
          متاحة في عضوية {need === 2 ? 'Pro' : 'Elite'} وأعلى. العضوية بتفتح أدوات بس ومابتغيّرش نسبة العمولة.
        </Text>
      </View>
      <Pressable
        onPress={() => router.navigate({ pathname: '/packages', params: { view: 'why' } })}
        style={({ pressed }) => [styles.btn, pressed && styles.pressed]}>
        <Icon name="crown" size={16} color={colors.navy} strokeWidth={2} />
        <Text style={styles.btnText}>ليه ترقي؟</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  lockc: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#666EB0',
    backgroundColor: SD.surface,
  },
  lk: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SD.surface3,
  },
  tx: {
    flex: 1,
    minWidth: 160,
  },
  b: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    lineHeight: 20,
    color: SD.ink,
    textAlign: 'right',
  },
  span: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
  },
  btn: {
    height: 36,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.orange,
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.navy,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
});
