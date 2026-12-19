import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { dshort, fmt } from '@/features/seller/ledger';
import { SD } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

/** Prototype `.countup`: eases from 0 to `to` over ~0.9s. */
function useCountUp(to: number, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame = 0;
    const start = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, duration]);
  return value;
}

type Props = {
  available: number;
  incoming: number;
  nextAvailableOn: Date | null;
  hidden: boolean;
  onWithdraw: () => void;
  onHistory: () => void;
};

export function BalanceHero({ available, incoming, nextAvailableOn, hidden, onWithdraw, onHistory }: Props) {
  const shown = useCountUp(available);
  return (
    <View style={styles.hero} accessibilityLabel="رصيدك المتاح">
      <View style={[styles.ring, styles.ringA]} />
      <View style={[styles.ring, styles.ringB]} />
      <View style={styles.sheen} pointerEvents="none" />

      <View style={styles.l}>
        <Text style={styles.lText}>رصيدك المتاح للسحب</Text>
        <View style={styles.ok}>
          <Icon name="check" size={13} color="#62E39F" strokeWidth={2.4} />
          <Text style={styles.okText}>جاهز للسحب</Text>
        </View>
      </View>

      <View style={styles.amt}>
        <Text style={styles.amtValue}>{hidden ? '•••••' : fmt(shown)}</Text>
        <Text style={styles.amtUnit}>EGP</Text>
      </View>

      {nextAvailableOn ? (
        <View style={styles.sub2}>
          <Icon name="clock" size={14} color={SD.soft} strokeWidth={2} />
          <Text style={styles.sub2Text}>
            جاي في الطريق <Text style={styles.sub2Num}>{hidden ? '•••••' : fmt(incoming)}</Text> · أقرب عمولة تتاح{' '}
            {dshort(nextAvailableOn)}
          </Text>
        </View>
      ) : null}

      <View style={styles.acts}>
        <Pressable
          onPress={onWithdraw}
          accessibilityRole="button"
          style={({ pressed }) => [styles.btn, styles.btnEarn, pressed && styles.pressed]}>
          <Icon name="wallet" size={20} color={colors.navy} strokeWidth={2} />
          <Text style={[styles.btnText, { color: colors.navy }]}>اسحب أرباحك</Text>
        </Pressable>
        <Pressable
          onPress={onHistory}
          accessibilityRole="button"
          style={({ pressed }) => [styles.btn, styles.btnGhost, pressed && styles.pressed]}>
          <Icon name="list" size={20} color="#FFFFFF" strokeWidth={2} />
          <Text style={[styles.btnText, { color: '#FFFFFF' }]}>سجل العمولات</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: 8,
    marginHorizontal: 16,
    paddingTop: 20,
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#140F48',
    backgroundImage:
      'radial-gradient(260px 220px at 0% 100%, rgba(230,43,217,0.55), transparent 65%), radial-gradient(240px 200px at 100% 0%, rgba(255,138,0,0.45), transparent 65%), linear-gradient(150deg, #2A0A7A 0%, #140F48 55%, #0B0F2E 100%)',
    boxShadow: '0 0 0 1px rgba(0,212,255,0.35), 0 16px 40px rgba(122,0,255,0.45)',
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
  },
  ringA: {
    left: -30,
    top: -30,
    width: 140,
    height: 140,
    borderColor: 'rgba(0,212,255,0.25)',
  },
  ringB: {
    left: -10,
    top: -10,
    width: 100,
    height: 100,
    borderColor: 'rgba(255,138,0,0.3)',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundImage: 'linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%)',
  },
  l: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    color: SD.label,
  },
  ok: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(98,227,159,0.16)',
  },
  okText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 18,
    color: '#62E39F',
  },
  amt: {
    flexDirection: 'row-reverse',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 6,
    marginBottom: 2,
  },
  amtValue: {
    fontFamily: fonts.latinBold,
    fontSize: 44,
    lineHeight: 56,
    letterSpacing: -1,
    color: '#FFFFFF',
    textShadowColor: 'rgba(255,138,0,0.35)',
    textShadowRadius: 24,
  },
  amtUnit: {
    fontFamily: fonts.latinSemibold,
    fontSize: 18,
    color: SD.earn,
  },
  sub2: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  sub2Text: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.soft,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sub2Num: {
    fontFamily: fonts.latinBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  acts: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  btn: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
  },
  btnEarn: {
    backgroundColor: colors.orange,
  },
  btnGhost: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 24,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
