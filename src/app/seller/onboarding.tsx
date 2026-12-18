import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { INTRO_SLIDES, IntroStep } from '@/features/seller/onboarding/IntroStep';
import { loadSellerProfile } from '@/features/seller/api';
import { EarnButton, GhostBack, ObFoot, ObTop, obBackground } from '@/features/seller/onboarding/parts';
import { RegisterForm } from '@/features/seller/onboarding/RegisterForm';
import { Welcome } from '@/features/seller/onboarding/Welcome';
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

  // Reached after sign-in from the "بيع" toggle: someone who is already a seller goes straight in.
  useEffect(() => {
    let cancelled = false;
    void loadSellerProfile().then((profile) => {
      if (cancelled || !profile) return;
      setMode('sell');
      router.dismissTo('/dashboard');
    });
    return () => {
      cancelled = true;
    };
  }, [setMode]);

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
