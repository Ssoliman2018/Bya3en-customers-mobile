import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { colors, fonts } from '@/theme';

import type { HomeBanner } from './api';
import { bannerTheme } from './bannerThemes';

const GAP = 12;
const SIDE = 16;
const HEIGHT = 188;
const AUTO_ADVANCE_MS = 4500;

type Props = {
  banners: HomeBanner[];
  loading?: boolean;
  onPress?: (banner: HomeBanner) => void;
};

export function BannerCarousel({ banners, loading, onPress }: Props) {
  const { width } = useWindowDimensions();
  const cardWidth = width - SIDE * 2 - 28;
  const interval = cardWidth + GAP;

  const listRef = useRef<FlatList<HomeBanner>>(null);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const count = banners.length;

  useEffect(() => {
    if (dragging || count < 2) return;
    const timer = setTimeout(() => {
      const next = (active + 1) % count;
      listRef.current?.scrollToOffset({ offset: next * interval, animated: true });
      setActive(next);
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [active, count, dragging, interval]);

  const onMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = e.nativeEvent.contentOffset.x;
      const maxX = e.nativeEvent.contentSize.width - e.nativeEvent.layoutMeasurement.width;
      const index = x >= maxX - 2 ? count - 1 : Math.round(x / interval);
      setActive(Math.max(0, Math.min(count - 1, index)));
      setDragging(false);
    },
    [count, interval],
  );

  if (loading && count === 0) {
    return (
      <View style={styles.section}>
        <View style={[styles.skeleton, { width: cardWidth, marginHorizontal: SIDE }]} />
        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <Dot key={i} on={i === 0} />
          ))}
        </View>
      </View>
    );
  }

  if (count === 0) return null;

  return (
    <View style={styles.section} accessibilityLabel="عروض">
      <FlatList
        ref={listRef}
        data={banners}
        keyExtractor={(b) => b.id}
        horizontal
        inverted
        showsHorizontalScrollIndicator={false}
        snapToInterval={interval}
        decelerationRate="fast"
        disableIntervalMomentum
        contentContainerStyle={styles.track}
        style={styles.list}
        ItemSeparatorComponent={Separator}
        onScrollBeginDrag={() => setDragging(true)}
        onMomentumScrollEnd={onMomentumEnd}
        renderItem={({ item }) => (
          <BannerCard banner={item} width={cardWidth} onPress={() => onPress?.(item)} />
        )}
      />
      <View style={styles.dots}>
        {banners.map((b, i) => (
          <Dot key={b.id} on={i === active} />
        ))}
      </View>
    </View>
  );
}

function Separator() {
  return <View style={{ width: GAP }} />;
}

function Dot({ on }: { on: boolean }) {
  const style = useAnimatedStyle(() => ({
    width: withTiming(on ? 18 : 6, { duration: 250 }),
    opacity: withTiming(on ? 1 : 0.4, { duration: 250 }),
    backgroundColor: on ? colors.violet : colors.borderStrong,
  }));
  return <Animated.View style={[styles.dot, style]} />;
}

const isLatin = (s: string) => !/[\u0600-\u06FF]/.test(s);

function splitPrice(label: string) {
  const m = label.match(/^(.*?)([\d٠-٩][\d٠-٩,٬.]*)(.*)$/);
  if (!m) return null;
  return { before: m[1].trim(), amount: m[2], after: m[3].trim() };
}

function BannerCard({
  banner,
  width,
  onPress,
}: {
  banner: HomeBanner;
  width: number;
  onPress: () => void;
}) {
  const theme = bannerTheme(banner.bgColor);
  const price = banner.priceLabelAr ? splitPrice(banner.priceLabelAr) : null;
  const latinTitle = isLatin(banner.titleAr);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[banner.titleAr, banner.subtitleAr, banner.priceLabelAr].filter(Boolean).join('، ')}
      style={({ pressed }) => [styles.shadow, { width }, pressed && styles.pressed]}>
      <View style={[styles.card, { backgroundImage: theme.background }]}>
        <View pointerEvents="none" style={styles.vis}>
          <View style={styles.halo} />
          {banner.imageUrl ? (
            <Image
              source={{ uri: banner.imageUrl }}
              style={styles.art}
              contentFit="contain"
              transition={200}
            />
          ) : null}
        </View>

        <View style={styles.copy}>
          {banner.brandAr ? (
            <Text style={styles.spons} numberOfLines={1}>
              {banner.brandAr}
            </Text>
          ) : null}
          <Text style={latinTitle ? styles.titleLatin : styles.title} numberOfLines={2}>
            {banner.titleAr}
          </Text>
          {banner.subtitleAr ? (
            <Text style={styles.sub} numberOfLines={2}>
              {banner.subtitleAr}
            </Text>
          ) : null}

          {banner.priceLabelAr ? (
            price ? (
              <View style={styles.price}>
                {price.before ? <Text style={styles.priceSmall}>{price.before}</Text> : null}
                <Text style={styles.priceAmount}>{price.amount}</Text>
                {price.after ? <Text style={styles.priceSmall}>{price.after}</Text> : null}
              </View>
            ) : (
              <Text style={[styles.priceSmall, styles.priceAuto]}>{banner.priceLabelAr}</Text>
            )
          ) : null}

          {banner.ctaAr ? (
            <View
              style={[
                styles.cta,
                { backgroundColor: theme.ctaBg },
                theme.ctaPinned || !banner.priceLabelAr ? styles.ctaPinned : null,
              ]}>
              <Text style={[styles.ctaText, { color: theme.ctaText }]}>{banner.ctaAr}</Text>
              <Icon name="fwd" size={14} color={theme.ctaText} />
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: -64,
    zIndex: 2,
  },
  list: {
    marginBottom: -12,
  },
  track: {
    paddingHorizontal: SIDE,
    paddingBottom: 18,
  },
  skeleton: {
    height: HEIGHT,
    borderRadius: 24,
    backgroundColor: colors.surface300,
    marginBottom: 6,
    alignSelf: 'flex-end',
  },
  shadow: {
    height: HEIGHT,
    borderRadius: 24,
    boxShadow: '0 12px 30px rgba(11,15,46,0.22)',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  card: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    padding: 18,
  },
  vis: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '48%',
  },
  halo: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    left: 10,
    top: 18,
    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 65%)',
  },
  art: {
    position: 'absolute',
    left: -16,
    top: 0,
    width: 230,
    height: HEIGHT,
  },
  copy: {
    zIndex: 2,
    height: '100%',
    maxWidth: '54%',
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  spons: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    lineHeight: 16,
    color: '#FFFFFF',
    opacity: 0.9,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 30,
    color: '#FFFFFF',
    marginTop: 4,
    marginBottom: 2,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  titleLatin: {
    fontFamily: fonts.latinExtrabold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    color: '#FFFFFF',
    marginTop: 4,
    marginBottom: 2,
    textAlign: 'right',
    writingDirection: 'ltr',
  },
  sub: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 18,
    color: '#FFFFFF',
    opacity: 0.9,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  price: {
    marginTop: 'auto',
    flexDirection: 'row-reverse',
    alignItems: 'baseline',
    gap: 6,
  },
  priceAuto: {
    marginTop: 'auto',
  },
  priceSmall: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: '#FFFFFF',
  },
  priceAmount: {
    fontFamily: fonts.latinExtrabold,
    fontSize: 20,
    lineHeight: 24,
    color: '#FFFFFF',
  },
  cta: {
    marginTop: 8,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  ctaPinned: {
    marginTop: 'auto',
  },
  ctaText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 20,
  },
  dots: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  dot: {
    height: 6,
    borderRadius: 999,
  },
});
