import { useEffect } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DashedBox } from '@/components/ui/DashedBox';
import { Icon } from '@/components/ui/Icon';
import type { SellerProfile } from '@/store/seller';
import { colors, fonts } from '@/theme';

import { EarnButton, OB, ObFoot } from './parts';

const CONFETTI_COLORS = [colors.orange, colors.violet, colors.cyan, colors.magenta, '#62E39F'];
const PIECES = Array.from({ length: 26 }, (_, i) => ({
  right: `${(i * 37) % 100}%` as const,
  color: CONFETTI_COLORS[i % 5],
  delay: (i % 9) * 120,
}));

function ConfettiPiece({ right, color, delay, fall }: (typeof PIECES)[number] & { fall: number }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: 2400, easing: Easing.in(Easing.quad) }));
  }, [delay, t]);

  const style = useAnimatedStyle(() => ({
    opacity: t.value === 0 ? 0 : 1 - t.value,
    transform: [{ translateY: -40 + t.value * fall }, { rotate: `${t.value * 540}deg` }],
  }));

  return <Animated.View style={[styles.piece, { right, backgroundColor: color }, style]} />;
}

function Medal() {
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 350 });
    scale.value = withSequence(
      withTiming(1.08, { duration: 350, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 150 }),
    );
  }, [opacity, scale]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.medal, style]}>
      <Icon name="rocket" size={58} color="#FFFFFF" strokeWidth={1.75} />
    </Animated.View>
  );
}

type Props = {
  profile: SellerProfile;
  onDone: () => void;
};

export function Welcome({ profile, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const firstName = profile.name.split(' ')[0];

  return (
    <View style={styles.flex}>
      <View style={styles.welcome}>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {PIECES.map((p, i) => (
            <ConfettiPiece key={i} {...p} fall={height + 40} />
          ))}
        </View>

        <Medal />
        <Text style={styles.h2}>مبروك يا {firstName}! بقيت بيّاع</Text>
        <Text style={styles.p}>كود البيّاع بتاعك اتعمل. أي لينك هتولّده هيبقى عليه الكود ده.</Text>
        <DashedBox color={colors.orange} radius={12} style={styles.code}>
          <Text style={styles.codeText} selectable>
            {profile.code}
          </Text>
        </DashedBox>
        <Text style={[styles.p, styles.next]}>الخطوة الجاية: اختار عضويتك عشان تولّد لينكات</Text>

        <DashedBox color={OB.lineStrong} radius={999} strokeWidth={1} dash="3 3" style={styles.sim}>
          <Text style={styles.simTag}>PROTOTYPE</Text>
          <Text style={styles.simText}>تفعيل تجريبي</Text>
        </DashedBox>
      </View>

      <ObFoot bottom={insets.bottom}>
        <EarnButton label="روح للوحة بتاعتي" icon="dash" onPress={onDone} />
      </ObFoot>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  welcome: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  piece: {
    position: 'absolute',
    top: -20,
    width: 8,
    height: 14,
    borderRadius: 2,
  },
  medal: {
    width: 120,
    height: 120,
    borderRadius: 36,
    marginBottom: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: `linear-gradient(135deg, ${colors.orange}, ${colors.magenta} 60%, ${colors.violet})`,
    boxShadow: '0 0 60px rgba(255,138,0,0.5)',
  },
  h2: {
    marginBottom: 6,
    fontFamily: fonts.extrabold,
    fontSize: 26,
    lineHeight: 38,
    color: '#FFFFFF',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  p: {
    marginBottom: 16,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 23,
    color: OB.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  next: {
    marginTop: 14,
    marginBottom: 0,
  },
  code: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  codeText: {
    fontFamily: fonts.latinBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 1,
    color: OB.earn,
  },
  sim: {
    marginTop: 18,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  simTag: {
    fontFamily: fonts.latinBold,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.6,
    color: OB.earn,
  },
  simText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 16,
    color: OB.hint,
  },
});
