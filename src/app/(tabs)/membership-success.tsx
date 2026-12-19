import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { dshort, fmt } from '@/features/seller/ledger';
import { PACKAGES, TIER_COLORS } from '@/features/seller/membership/model';
import { SD } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

/** Prototype `Mok()`: medal + "activated / renewed / upgraded" + invoice. */
export default function MembershipSuccessScreen() {
  const insets = useSafeAreaInsets();
  const { inv, mode, pkg, amount, end } = useLocalSearchParams<{
    inv?: string;
    mode?: string;
    pkg?: string;
    amount?: string;
    end?: string;
  }>();
  const name = pkg ?? '';
  const tier = PACKAGES.find((p) => p.name === name)?.tier ?? 2;
  const [c1, c2] = TIER_COLORS[tier];
  const title = mode === 'upgrade' ? `اترقّيت لـ ${name}` : mode === 'renew' ? 'عضويتك اتجددت' : 'عضويتك اتفعّلت';
  const endDate = end ? new Date(`${end.slice(0, 10)}T00:00:00`) : null;

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <StatusBar style="light" />
      <View style={styles.welcome}>
        <Animated.View
          entering={ZoomIn.duration(500)}
          style={[styles.medal, { backgroundImage: `linear-gradient(135deg, ${c1}, ${c2})` }]}>
          <Icon name="crown" size={58} color="#FFFFFF" strokeWidth={1.8} />
        </Animated.View>
        <Text style={styles.h2}>{title}</Text>
        <Text style={styles.p}>
          {name} شغّالة{endDate ? ` لحد ${dshort(endDate)}` : ''}.{'\n'}فاتورة{' '}
          <Text style={styles.num}>{inv ?? ''}</Text> · <Text style={styles.num}>{fmt(Number(amount ?? 0))}</Text> EGP
        </Text>
        <View style={styles.sim}>
          <Text style={styles.simTag}>PROTOTYPE</Text>
          <Text style={styles.simText}>الدفع لسه مش متوصّل</Text>
        </View>
      </View>

      <View style={styles.foot}>
        <Pressable
          onPress={() => router.navigate('/membership')}
          accessibilityLabel="عضويتي"
          style={({ pressed }) => [styles.btn, styles.ghost, pressed && styles.pressed]}>
          <Text style={[styles.btnText, { color: '#FFFFFF' }]}>عضويتي</Text>
        </Pressable>
        <Pressable
          onPress={() => router.navigate('/link-generator')}
          style={({ pressed }) => [styles.btn, styles.earn, pressed && styles.pressed]}>
          <Icon name="link" size={18} color={colors.navy} strokeWidth={2} />
          <Text style={[styles.btnText, { color: colors.navy }]}>ولّد لينك</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SD.bg,
  },
  welcome: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  medal: {
    width: 120,
    height: 120,
    marginBottom: 18,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 60px rgba(255,138,0,0.5)',
  },
  h2: {
    marginBottom: 6,
    fontFamily: fonts.extrabold,
    fontSize: 26,
    lineHeight: 38,
    color: SD.ink,
    textAlign: 'center',
  },
  p: {
    marginBottom: 16,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 23,
    color: '#C9CBE3',
    textAlign: 'center',
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  sim: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,176,77,0.4)',
    backgroundColor: 'rgba(255,138,0,0.12)',
  },
  simTag: {
    fontFamily: fonts.latinBold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: SD.earn,
  },
  simText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: '#FFD6A0',
  },
  foot: {
    flexDirection: 'row-reverse',
    gap: 8,
    paddingHorizontal: 16,
  },
  btn: {
    height: 52,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
  },
  earn: {
    flex: 1,
    backgroundColor: colors.orange,
  },
  ghost: {
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
});
