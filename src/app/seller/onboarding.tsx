import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { INTRO_SLIDES, IntroStep } from '@/features/seller/onboarding/IntroStep';
import { EarnButton, GhostBack, OB, ObFoot, ObTop, obBackground } from '@/features/seller/onboarding/parts';
import { RegisterForm } from '@/features/seller/onboarding/RegisterForm';
import { Welcome } from '@/features/seller/onboarding/Welcome';
import { fonts } from '@/theme';
import { useModeStore } from '@/store/mode';
import type { SellerProfile } from '@/store/seller';

const FORM_STEP = INTRO_SLIDES.length;
/** Five intro bars plus one for the register form. */
const BARS = INTRO_SLIDES.length + 1;

export default function SellerOnboardingScreen() {
  const insets = useSafeAreaInsets();
  const setMode = useModeStore((s) => s.setMode);
  const [step, setStep] = useState(0);
  const [registered, setRegistered] = useState<SellerProfile | null>(null);

  const go = (next: number) => {
    void Haptics.selectionAsync();
    setStep(next);
  };

  const back = () => {
    if (step > 0) go(step - 1);
    else router.back();
  };

  const finish = () => {
    setMode('sell');
    router.dismissTo('/dashboard');
  };

  let content;
  if (registered) {
    content = <Welcome profile={registered} onDone={finish} />;
  } else if (step === FORM_STEP) {
    content = <RegisterForm steps={BARS} onBack={back} onDone={setRegistered} />;
  } else {
    const isLast = step === INTRO_SLIDES.length - 1;
    content = (
      <>
        <View style={{ paddingTop: insets.top + 8 }}>
          <ObTop filled={step + 1} total={BARS} onBack={back} onSkip={() => go(FORM_STEP)} />
        </View>
        <IntroStep key={step} slide={INTRO_SLIDES[step]} />
        <Text style={styles.note}>قواعد مؤقتة للنموذج التجريبي وقابلة للتعديل من الإدارة.</Text>
        <ObFoot bottom={insets.bottom}>
          {step > 0 ? <GhostBack onPress={back} /> : null}
          <EarnButton label={isLast ? 'يلا نسجّل' : 'التالي'} icon="fwd" iconAfter onPress={() => go(step + 1)} />
        </ObFoot>
      </>
    );
  }

  return (
    <View style={obBackground}>
      <StatusBar style="light" />
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    paddingHorizontal: 20,
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: OB.note,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
