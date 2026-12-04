import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';

import { Icon, type IconName } from '@/components/ui/Icon';
import { colors, fonts } from '@/theme';

export type IllustrationKey = 'how' | 'link' | 'earn' | 'time' | 'pay';

const SIZE = 230;
const linkProduct = require('@/assets/images/seller/ob-link-product.png');

/** Ports of the prototype's `obIll()` SVGs (230×230, laid out left-to-right). */
export function Illustration({ name }: { name: IllustrationKey }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === 'how' ? <How /> : null}
      {name === 'link' ? <LinkIll /> : null}
      {name === 'earn' ? <Earn /> : null}
      {name === 'time' ? <Time /> : null}
      {name === 'pay' ? <Pay /> : null}
    </View>
  );
}

const TILES: { x: number; y: number; bg: string; icon: IconName; label: string; ink: string }[] = [
  { x: 115, y: 46, bg: colors.violet, icon: 'store', label: 'التاجر', ink: '#FFFFFF' },
  { x: 42, y: 150, bg: colors.cyan, icon: 'user', label: 'العميل', ink: colors.navy },
  { x: 188, y: 150, bg: colors.orange, icon: 'coins', label: 'إنت', ink: colors.navy },
];

function How() {
  return (
    <>
      <Svg width={SIZE} height={SIZE} viewBox="0 0 230 230" style={StyleSheet.absoluteFill}>
        <Circle cx={115} cy={115} r={100} fill="none" stroke="#2B3270" strokeDasharray="4 6" />
        <Path
          d="M92 92 62 120M138 92l30 28M78 150h70"
          stroke="#C09BFF"
          strokeWidth={2}
          strokeDasharray="5 5"
          fill="none"
        />
        <Path d="M148 145 158 150 148 155z" fill="#C09BFF" />
      </Svg>
      {TILES.map((t) => (
        <View key={t.label} style={[styles.tileWrap, { left: t.x - 30, top: t.y - 30 }]}>
          <View style={[styles.tile, { backgroundColor: t.bg }]}>
            <Icon name={t.icon} size={28} color={t.ink} strokeWidth={1.8} />
          </View>
          <Text style={styles.tileLabel}>{t.label}</Text>
        </View>
      ))}
    </>
  );
}

function LinkIll() {
  return (
    <>
      <Svg width={SIZE} height={SIZE} viewBox="0 0 230 230" style={StyleSheet.absoluteFill}>
        <Rect x={40} y={30} width={150} height={150} rx={26} fill="#151A45" stroke="#2B3270" />
      </Svg>
      <Image source={linkProduct} style={styles.linkProduct} contentFit="contain" />
      <Svg width={SIZE} height={SIZE} viewBox="0 0 230 230" style={StyleSheet.absoluteFill}>
        <Rect
          x={22}
          y={150}
          width={186}
          height={44}
          rx={14}
          fill="#3A240E"
          stroke={colors.orange}
          strokeDasharray="5 4"
        />
        <SvgText x={115} y={178} textAnchor="middle" fontFamily={fonts.latinSemibold} fontSize={12} fill="#FFB04D">
          bayya3een.app/r/AHMED24
        </SvgText>
      </Svg>
    </>
  );
}

function Earn() {
  return (
    <>
      <Svg width={SIZE} height={SIZE} viewBox="0 0 230 230" style={StyleSheet.absoluteFill}>
        <Rect x={30} y={50} width={170} height={130} rx={24} fill="#151A45" stroke="#2B3270" />
        <SvgText x={185} y={86} textAnchor="end" fontFamily={fonts.regular} fontSize={13} fill="#A7AACB">
          سعر المنتج
        </SvgText>
        <SvgText x={45} y={86} fontFamily={fonts.latinBold} fontSize={14} fill="#FFFFFF">
          4,850
        </SvgText>
        <SvgText x={185} y={114} textAnchor="end" fontFamily={fonts.regular} fontSize={13} fill="#A7AACB">
          عمولتك
        </SvgText>
        <SvgText x={45} y={114} fontFamily={fonts.latinBold} fontSize={14} fill="#FFFFFF">
          × 10%
        </SvgText>
        <Rect x={44} y={130} width={142} height={36} rx={12} fill={colors.orange} />
        <SvgText x={115} y={154} textAnchor="middle" fontFamily={fonts.latinExtrabold} fontSize={17} fill={colors.navy}>
          +485 EGP
        </SvgText>
        <Circle cx={190} cy={44} r={22} fill={colors.orange} />
      </Svg>
      <View style={styles.earnCoin}>
        <Icon name="coins" size={24} color={colors.navy} strokeWidth={2} />
      </View>
    </>
  );
}

function Time() {
  const steps: [string, string, number][] = [
    ['اتطلب', '#FFC266', 30],
    ['اتسلّم', '#7FDBFF', 95],
    ['متاحة', '#62E39F', 190],
  ];
  return (
    <Svg width={SIZE} height={SIZE} viewBox="0 0 230 230">
      <Path d="M46 110h33M111 110h63" stroke="#666EB0" strokeWidth={3} strokeDasharray="6 5" />
      {steps.map(([label, c, x]) => (
        <Circle key={label} cx={x} cy={110} r={16} fill={c} />
      ))}
      {steps.map(([label, , x]) => (
        <SvgText key={label} x={x} y={150} textAnchor="middle" fontFamily={fonts.bold} fontSize={13} fill="#FFFFFF">
          {label}
        </SvgText>
      ))}
      <Rect x={112} y={64} width={62} height={28} rx={10} fill="#24165A" />
      <SvgText x={143} y={83} textAnchor="middle" fontFamily={fonts.latinBold} fontSize={12} fill="#C09BFF">
        14 days
      </SvgText>
    </Svg>
  );
}

function Pay() {
  const rows: [string, string, number][] = [
    ['VF', '#E60000', 40],
    ['IP', '#5B2C83', 95],
    ['BK', '#0E3A5C', 150],
  ];
  return (
    <Svg width={SIZE} height={SIZE} viewBox="0 0 230 230">
      {rows.map(([t, , y]) => (
        <Rect key={`r${t}`} x={35} y={y} width={160} height={44} rx={14} fill="#151A45" stroke="#2B3270" />
      ))}
      {rows.map(([t, c, y]) => (
        <Rect key={`l${t}`} x={45} y={y + 8} width={28} height={28} rx={8} fill={c} />
      ))}
      {rows.map(([t, , y]) => (
        <SvgText
          key={`t${t}`}
          x={59}
          y={y + 27}
          textAnchor="middle"
          fontFamily={fonts.latinExtrabold}
          fontSize={10}
          fill="#FFFFFF">
          {t}
        </SvgText>
      ))}
      {rows.map(([t, , y], i) => (
        <Rect
          key={`b${t}`}
          x={i === 0 ? 120 : 140}
          y={y + 18}
          width={i === 0 ? 62 : 42}
          height={8}
          rx={4}
          fill="#2B3270"
        />
      ))}
      <Rect x={60} y={10} width={110} height={26} rx={13} fill="#0E3222" />
      <SvgText x={115} y={28} textAnchor="middle" fontFamily={fonts.latinBold} fontSize={12} fill="#62E39F">
        min 200 EGP
      </SvgText>
    </Svg>
  );
}

const styles = StyleSheet.create({
  box: {
    width: SIZE,
    height: SIZE,
    alignSelf: 'center',
    marginBottom: 18,
  },
  tileWrap: {
    position: 'absolute',
    width: 60,
    alignItems: 'center',
  },
  tile: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: {
    position: 'absolute',
    top: 64,
    width: 90,
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 22,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  linkProduct: {
    position: 'absolute',
    left: 60,
    top: 44,
    width: 108,
    height: 108,
  },
  earnCoin: {
    position: 'absolute',
    left: 178,
    top: 32,
  },
});
