import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { fonts } from '@/theme';

import { Illustration, type IllustrationKey } from './Illustrations';
import { OB, RichText } from './parts';

export type IntroSlide = { k: string; title: string; body: string; ill: IllustrationKey };

/** Prototype `OB` steps — temporary programme rules, editable from the admin panel later. */
export const INTRO_SLIDES: IntroSlide[] = [
  {
    k: '01',
    title: 'إزاي بتكسب من بياعين؟',
    body: 'إنت مش محتاج محل ولا بضاعة ولا رأس مال. بياعين والتجار بيتكفّلوا بالسعر والشحن والتوصيل، و**إنت بتروّج بس**.',
    ill: 'how',
  },
  {
    k: '02',
    title: 'ولّد لينك لأي منتج',
    body: 'اختار منتج، اضغط **ولّد لينك**، وشاركه على واتساب أو فيسبوك أو تيليجرام. كل لينك عليه كود خاص بيك.',
    ill: 'link',
  },
  {
    k: '03',
    title: 'عمولة على كل بيعة',
    body: 'لو حد اشترى من لينكك خلال **7 أيام** من آخر ضغطة، بتاخد عمولة **نسبتها حسب المنتج**. والعميل كمان بياخد خصم لما يطلب من لينكك.',
    ill: 'earn',
  },
  {
    k: '04',
    title: 'إمتى الفلوس تبقى بتاعتك؟',
    body: 'العمولة بتبقى **متاحة للسحب بعد فترة الإرجاع** من تسليم الطلب، لو الطلب ما اترجعش.',
    ill: 'time',
  },
  {
    k: '05',
    title: 'اسحب أرباحك بسهولة',
    body: 'أول ما رصيدك يوصل **200 EGP** تقدر تطلب سحب على **محفظة موبايل** أو **إنستاباي**، والإدارة بتراجع الطلب وتحوّله.',
    ill: 'pay',
  },
];

export function IntroStep({ slide }: { slide: IntroSlide }) {
  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.stage}>
      <Illustration name={slide.ill} />
      <Text style={styles.num}>STEP {slide.k} / 05</Text>
      <Text style={styles.title}>{slide.title}</Text>
      <View style={styles.bodyWrap}>
        <RichText text={slide.body} style={styles.body} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  num: {
    fontFamily: fonts.latinBold,
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 1,
    color: OB.earn,
    textAlign: 'center',
  },
  title: {
    marginTop: 6,
    marginBottom: 8,
    fontFamily: fonts.extrabold,
    fontSize: 26,
    lineHeight: 38,
    color: '#FFFFFF',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  bodyWrap: {
    alignSelf: 'center',
    maxWidth: 300,
  },
  body: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 24,
    color: OB.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
