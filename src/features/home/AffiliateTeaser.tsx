import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { colors, fonts, formatNumber } from '@/theme';

const exampleImage = require('@/assets/images/home/aff-example.png');

const EXAMPLE = { name: 'طقم حلل جرانيت', priceEgp: 4850, rate: 10 };

const steps: { icon: IconName; label: string; earn?: boolean }[] = [
  { icon: 'search', label: 'اختار منتج' },
  { icon: 'share', label: 'شارك لينكك' },
  { icon: 'coins', label: 'اكسب عمولتك', earn: true },
];

type Props = {
  onStart?: () => void;
  onMerchant?: () => void;
};

export function AffiliateTeaser({ onStart, onMerchant }: Props) {
  const commission = Math.round((EXAMPLE.priceEgp * EXAMPLE.rate) / 100);

  return (
    <View style={styles.shadow}>
      <View style={styles.card}>
        <View pointerEvents="none" style={styles.glowViolet} />
        <View pointerEvents="none" style={styles.glowOrange} />
        <Text style={styles.proto}>PROTOTYPE</Text>

        <View style={styles.kicker}>
          <Icon name="coins" size={14} color="#FFB04D" />
          <Text style={styles.kickerText}>بياعين للبيّاعين</Text>
        </View>

        <Text style={styles.title} accessibilityRole="header">
          ابدأ بيع واكسب عمولتك
        </Text>
        <Text style={styles.sub}>
          اختار أي منتج على بياعين، شاركه مع صحابك وأهلك، وخد عمولة على كل بيعة. من غير رأس مال ولا مخزن.
        </Text>

        <View style={styles.steps}>
          {steps.map((s) => (
            <View key={s.label} style={styles.step}>
              <View style={[styles.stepIcon, s.earn && styles.stepIconEarn]}>
                <Icon name={s.icon} size={18} color={s.earn ? colors.inkOnOrange : '#FFFFFF'} />
              </View>
              <Text style={styles.stepText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.example}>
          <Image source={exampleImage} style={styles.mini} contentFit="cover" />
          <Text style={styles.exampleText}>
            مثال: لو بعت {EXAMPLE.name} بـ{' '}
            <Text style={styles.latin}>{formatNumber(EXAMPLE.priceEgp)} EGP</Text>، تكسب{' '}
            <Text style={styles.earn}>{formatNumber(commission)} EGP</Text> (
            <Text style={styles.latin}>{EXAMPLE.rate}%</Text>)
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={onStart}
          style={({ pressed }) => [styles.go, pressed && styles.pressed]}>
          <Icon name="coins" size={18} color={colors.inkOnOrange} />
          <Text style={styles.goText}>ابدأ الربح الآن</Text>
        </Pressable>

        <Pressable accessibilityRole="button" onPress={onMerchant} style={styles.merch}>
          <Text style={styles.merchText}>عندك بضاعة؟ اعرض منتجاتك على بياعين كتاجر</Text>
          <Icon name="fwd" size={16} color="#C09BFF" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    marginTop: 24,
    marginHorizontal: 16,
    borderRadius: 24,
    boxShadow: '0 14px 34px rgba(11,15,46,0.25)',
  },
  card: {
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.navy,
    paddingTop: 20,
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  glowViolet: {
    position: 'absolute',
    width: 260,
    height: 260,
    left: -90,
    top: -110,
    borderRadius: 130,
    backgroundImage: 'radial-gradient(circle, rgba(122,0,255,0.8) 0%, rgba(122,0,255,0) 65%)',
  },
  glowOrange: {
    position: 'absolute',
    width: 220,
    height: 220,
    right: -90,
    bottom: -120,
    borderRadius: 110,
    backgroundImage: 'radial-gradient(circle, rgba(255,138,0,0.55) 0%, rgba(255,138,0,0) 65%)',
  },
  proto: {
    position: 'absolute',
    top: 16,
    left: 16,
    fontFamily: fonts.latinBold,
    fontSize: 9,
    lineHeight: 14,
    letterSpacing: 0.54,
    color: '#A7AACB',
  },
  kicker: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,138,0,0.18)',
  },
  kickerText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 18,
    color: '#FFB04D',
  },
  title: {
    marginTop: 10,
    marginBottom: 4,
    fontFamily: fonts.extrabold,
    fontSize: 24,
    lineHeight: 36,
    color: '#FFFFFF',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sub: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 21,
    color: '#C9CBE3',
    textAlign: 'right',
    writingDirection: 'rtl',
    maxWidth: 300,
    alignSelf: 'flex-end',
  },
  steps: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginVertical: 16,
  },
  step: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingLeft: 8,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  stepIcon: {
    width: 34,
    height: 34,
    marginVertical: -1,
    marginRight: -1,
    borderRadius: 12,
    backgroundColor: 'rgba(122,0,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconEarn: {
    backgroundColor: colors.orange,
  },
  stepText: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    color: '#E4E3F5',
    writingDirection: 'rtl',
  },
  example: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginBottom: 14,
  },
  mini: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  exampleText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 20,
    color: '#C9CBE3',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  latin: {
    fontFamily: fonts.latinMedium,
  },
  earn: {
    fontFamily: fonts.latinBold,
    fontSize: 15,
    color: '#FFB04D',
  },
  go: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: colors.orange,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    boxShadow: '0 10px 30px rgba(255,138,0,0.35)',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  goText: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.inkOnOrange,
  },
  merch: {
    marginTop: 12,
    minHeight: 40,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  merchText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: '#C09BFF',
    writingDirection: 'rtl',
  },
});
