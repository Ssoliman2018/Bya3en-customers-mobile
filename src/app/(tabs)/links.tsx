import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/ui/Chip';
import { DashedBox } from '@/components/ui/DashedBox';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { CHANNELS as LINK_CHANNELS, type LinkSummary, fmt } from '@/features/seller/ledger';
import { LinkCard } from '@/features/seller/LinkCard';
import { linkUrl, useSellerLinks } from '@/features/seller/links';
import { LinkModeNote } from '@/features/seller/membership/Banner';
import { SD } from '@/features/seller/ui';
import { copyText } from '@/lib/clipboard';
import { colors, fonts } from '@/theme';

type LinkSort = 'new' | 'clicks' | 'orders' | 'earn';

const SORTS: [LinkSort, string][] = [
  ['new', 'الأحدث'],
  ['clicks', 'أكتر ضغطات'],
  ['orders', 'أكتر طلبات'],
  ['earn', 'أكتر أرباح'],
];
const CHANNELS = ['all', ...LINK_CHANNELS];

const SORT_FN: Record<LinkSort, (a: LinkSummary, b: LinkSummary) => number> = {
  new: (a, b) => b.created.getTime() - a.created.getTime(),
  clicks: (a, b) => b.clicks - a.clicks,
  orders: (a, b) => b.orders - a.orders,
  earn: (a, b) => b.est + b.conf - (a.est + a.conf),
};

export default function LinksScreen() {
  const insets = useSafeAreaInsets();
  const { links, isLoading, isError, refetch } = useSellerLinks();
  const [sort, setSort] = useState<LinkSort>('new');
  const [channel, setChannel] = useState('all');
  const [toast, showToast] = useToast();
  const list = useRef<FlatList<LinkSummary>>(null);

  const totals = useMemo(
    () =>
      links.reduce(
        (t, l) => ({ clicks: t.clicks + l.clicks, orders: t.orders + l.orders, earn: t.earn + l.est + l.conf }),
        { clicks: 0, orders: 0, earn: 0 },
      ),
    [links],
  );

  const items = useMemo(
    () => (channel === 'all' ? links : links.filter((l) => l.camp === channel)).slice().sort(SORT_FN[sort]),
    [links, channel, sort],
  );

  const pick = (fn: () => void) => () => {
    void Haptics.selectionAsync();
    fn();
    list.current?.scrollToOffset({ offset: 0, animated: false });
  };

  const copyLink = useCallback(
    async (l: LinkSummary) => {
      if (await copyText(linkUrl(l.code))) showToast('اتنسخ اللينك');
    },
    [showToast],
  );
  const shareLink = useCallback((l: LinkSummary) => {
    void Share.share({ message: `${l.productName}\n${linkUrl(l.code)}` });
  }, []);
  const newForSame = useCallback(
    (l: LinkSummary) => router.navigate({ pathname: '/link-generator', params: { id: l.productId } }),
    [],
  );

  const header = (
    <View>
      <LinkModeNote />
      <View style={styles.sumrow}>
        {[
          ['لينكات', String(links.length), SD.ink],
          ['ضغطات', fmt(totals.clicks), SD.ink],
          ['طلبات', String(totals.orders), SD.ink],
          ['أرباح', fmt(totals.earn), SD.earn],
        ].map(([label, value, color]) => (
          <View key={label} style={styles.sum}>
            <Text style={styles.sumLabel}>{label}</Text>
            <Text style={[styles.sumValue, { color }]}>{value}</Text>
          </View>
        ))}
      </View>

      <FlatList
        data={SORTS}
        horizontal
        inverted
        showsHorizontalScrollIndicator={false}
        keyExtractor={([k]) => k}
        contentContainerStyle={styles.hrow}
        renderItem={({ item: [k, label] }) => (
          <Chip dark small label={label} on={sort === k} onPress={pick(() => setSort(k))} />
        )}
      />
      <FlatList
        data={CHANNELS}
        horizontal
        inverted
        showsHorizontalScrollIndicator={false}
        keyExtractor={(c) => c}
        contentContainerStyle={styles.hrow}
        renderItem={({ item }) => (
          <Chip
            dark
            small
            label={item === 'all' ? 'كل القنوات' : item}
            on={channel === item}
            onPress={pick(() => setChannel(item))}
          />
        )}
      />

      <View style={styles.cntRow}>
        <Text style={styles.cntText}>
          <Text style={styles.num}>{items.length}</Text> لينك
        </Text>
        <Text style={[styles.cntText, styles.cntHint]} numberOfLines={2}>
          المتوقعة = لسه ما اتسلّمتش أو في فترة الإرجاع · المؤكدة = متاحة للسحب
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.sh, { paddingTop: insets.top + 8 }]}>
        <View style={styles.shText}>
          <Text style={styles.h1}>لينكاتي</Text>
          <Text style={styles.sub}>كل لينك ليه كود فريد · انسخه أو شاركه في أي وقت</Text>
        </View>
        <Pressable
          onPress={() => router.navigate('/link-generator')}
          style={({ pressed }) => [styles.newBtn, pressed && styles.pressed]}>
          <Icon name="plus" size={18} color={colors.navy} strokeWidth={2.2} />
          <Text style={styles.newText}>لينك جديد</Text>
        </Pressable>
      </View>

      <FlatList
        ref={list}
        data={items}
        keyExtractor={(l) => l.code}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <LinkCard link={item} onCopy={copyLink} onShare={shareLink} onNew={newForSame} />
          </View>
        )}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.empty}>
              <ActivityIndicator color={SD.muted} />
            </View>
          ) : isError ? (
            <Pressable onPress={() => void refetch()} style={styles.empty} accessibilityRole="button">
              <Text style={styles.emptyTitle}>ما قدرناش نحمّل لينكاتك</Text>
              <Text style={styles.emptyText}>اضغط هنا عشان نجرّب تاني.</Text>
            </Pressable>
          ) : (
            <View style={styles.empty}>
              <View style={styles.emptyIc}>
                <Icon name="link" size={34} color={SD.accent} />
              </View>
              <Text style={styles.emptyTitle}>{links.length ? 'مفيش لينكات للقناة دي' : 'لسه ما عملتش لينكات'}</Text>
              <Text style={styles.emptyText}>ولّد لينك لأي منتج وشاركه، وأي طلب منه خلال 7 أيام بيتحسب لك.</Text>
            </View>
          )
        }
        ListFooterComponent={
          <DashedBox color={SD.borderStrong} radius={14} strokeWidth={1} style={styles.footNote}>
            <Text style={styles.footText}>
              الضغطة المتكررة من نفس الجهاز خلال 30 دقيقة، وضغطاتك إنت على لينكاتك، مش بتتحسب.
            </Text>
          </DashedBox>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
      {toast}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SD.bg,
  },
  sh: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: SD.bg,
  },
  shText: {
    flex: 1,
  },
  h1: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 28,
    color: SD.ink,
    textAlign: 'right',
  },
  sub: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: SD.muted,
    textAlign: 'right',
  },
  newBtn: {
    minHeight: 40,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.orange,
  },
  newText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.navy,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  sumrow: {
    flexDirection: 'row-reverse',
    gap: 6,
    marginTop: 12,
    marginHorizontal: 16,
  },
  sum: {
    flex: 1,
    padding: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
    alignItems: 'center',
  },
  sumLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: SD.muted,
  },
  sumValue: {
    fontFamily: fonts.latinBold,
    fontSize: 16,
    lineHeight: 22,
  },
  hrow: {
    gap: 8,
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  cntRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  cntText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
  },
  cntHint: {
    flexShrink: 1,
    fontSize: 11,
    textAlign: 'left',
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  cardWrap: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  listContent: {
    paddingBottom: 24,
  },
  empty: {
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  emptyIc: {
    width: 72,
    height: 72,
    marginBottom: 12,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SD.violetSoft,
  },
  emptyTitle: {
    marginBottom: 4,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
  },
  emptyText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 22,
    color: SD.muted,
    textAlign: 'center',
  },
  footNote: {
    marginTop: 14,
    marginHorizontal: 16,
    padding: 12,
  },
  footText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'center',
  },
});
