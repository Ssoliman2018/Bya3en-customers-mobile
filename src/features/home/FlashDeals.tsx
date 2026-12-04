import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useModeStore } from '@/store/mode';
import { colors, fonts, formatNumber } from '@/theme';

import type { FlashDeal } from './api';

const CARD_WIDTH = 142;

type Props = {
  deals: FlashDeal[];
  onPressDeal?: (deal: FlashDeal) => void;
};

export function FlashDeals({ deals, onPressDeal }: Props) {
  const sell = useModeStore((s) => s.mode === 'sell');

  if (deals.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <View style={styles.titleRow}>
          <Icon name="bolt" size={22} color={colors.ink} />
          <Text style={styles.title} accessibilityRole="header">
            عروض النهارده
          </Text>
        </View>
        <Countdown />
      </View>

      <FlatList
        data={deals}
        keyExtractor={(d) => d.id}
        horizontal
        inverted
        showsHorizontalScrollIndicator={false}
        style={styles.list}
        contentContainerStyle={styles.track}
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => (
          <DealCard deal={item} sell={sell} onPress={() => onPressDeal?.(item)} />
        )}
      />
    </View>
  );
}

function Separator() {
  return <View style={{ width: 12 }} />;
}

function secondsToMidnight() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
}

function Countdown() {
  const [left, setLeft] = useState(secondsToMidnight);

  useEffect(() => {
    const id = setInterval(() => setLeft(secondsToMidnight()), 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');
  const parts = [pad(Math.floor(left / 3600)), pad(Math.floor((left % 3600) / 60)), pad(left % 60)];

  return (
    <View
      style={styles.timer}
      accessible
      accessibilityLabel={`الوقت المتبقي ${parts.join(':')}`}>
      {parts.map((p, i) => (
        <View key={i} style={styles.timerGroup}>
          {i > 0 ? <Text style={styles.timerSep}>:</Text> : null}
          <Text style={styles.timerBox}>{p}</Text>
        </View>
      ))}
    </View>
  );
}

function DealCard({ deal, sell, onPress }: { deal: FlashDeal; sell: boolean; onPress: () => void }) {
  const discount =
    deal.compareAtEgp && deal.compareAtEgp > deal.priceEgp
      ? Math.round(((deal.compareAtEgp - deal.priceEgp) / deal.compareAtEgp) * 100)
      : 0;
  const commission = Math.round((deal.priceEgp * deal.commissionRate) / 100);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${deal.nameAr}، ${formatNumber(deal.priceEgp)} جنيه`}
      style={({ pressed }) => [styles.cardShadow, pressed && styles.pressed]}>
      <View style={styles.card}>
        <View style={styles.img}>
          {deal.imageUrl ? (
            <Image source={{ uri: deal.imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
          ) : null}
          {discount > 0 ? <Text style={styles.off}>-{discount}%</Text> : null}
        </View>

        <View style={styles.body}>
          <Text style={styles.name} numberOfLines={1}>
            {deal.nameAr}
          </Text>
          <Text style={styles.price}>
            {formatNumber(deal.priceEgp)} <Text style={styles.priceUnit}>EGP</Text>
          </Text>
          {deal.compareAtEgp ? <Text style={styles.old}>{formatNumber(deal.compareAtEgp)}</Text> : null}
          {sell ? (
            <Text style={styles.earn}>
              اكسب <Text style={styles.earnNum}>{formatNumber(commission)} EGP</Text>
            </Text>
          ) : null}
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${deal.soldPct}%` }]} />
          </View>
          <Text style={styles.sold}>
            اتباع <Text style={styles.soldNum}>{deal.soldPct}%</Text>
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 24,
    marginHorizontal: 16,
    paddingTop: 14,
    paddingHorizontal: 16,
    paddingBottom: 4,
    borderRadius: 24,
    backgroundImage: `linear-gradient(180deg, ${colors.violetSoft} 0%, rgba(241,232,255,0) 100%)`,
  },
  head: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 28,
    color: colors.ink,
    writingDirection: 'rtl',
  },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timerGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 3,
  },
  timerBox: {
    minWidth: 26,
    height: 24,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: colors.navy,
    color: '#FFFFFF',
    fontFamily: fonts.latinBold,
    fontSize: 12,
    lineHeight: 24,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  timerSep: {
    fontFamily: fonts.latinBold,
    fontSize: 12,
    lineHeight: 24,
    color: colors.navy,
  },
  list: {
    marginHorizontal: -16,
  },
  track: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
  },
  cardShadow: {
    width: CARD_WIDTH,
    borderRadius: 16,
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.surface200,
  },
  img: {
    aspectRatio: 1,
    margin: 6,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface300,
  },
  off: {
    position: 'absolute',
    top: 6,
    right: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#B3261E',
    color: '#FFFFFF',
    fontFamily: fonts.latinBold,
    fontSize: 12,
    lineHeight: 16,
    writingDirection: 'rtl',
  },
  body: {
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  name: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  price: {
    fontFamily: fonts.latinBold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'ltr',
  },
  priceUnit: {
    fontFamily: fonts.latinSemibold,
    fontSize: 11,
    color: colors.inkMuted,
  },
  old: {
    fontFamily: fonts.latinMedium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkMuted,
    textDecorationLine: 'line-through',
    textAlign: 'right',
  },
  earn: {
    marginTop: 3,
    fontFamily: fonts.bold,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.earnText,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  earnNum: {
    fontFamily: fonts.latinBold,
  },
  bar: {
    height: 6,
    marginTop: 6,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.surface300,
    alignItems: 'flex-end',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
    backgroundImage: `linear-gradient(90deg, ${colors.orange} 0%, ${colors.magenta} 100%)`,
  },
  sold: {
    marginTop: 3,
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.inkMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  soldNum: {
    fontFamily: fonts.latinSemibold,
  },
});
