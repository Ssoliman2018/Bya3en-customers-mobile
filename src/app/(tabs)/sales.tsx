import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { BarChart, Kpi, period } from '@/features/seller/dashboard/Analytics';
import { type ChartPoint, CHANNELS, dshort, fmt, ledgerSeries, useSellerLedger } from '@/features/seller/demo';
import { LockCard } from '@/features/seller/membership/LockCard';
import { activeTier, useMembership } from '@/features/seller/membership/model';
import { SD, SimTag, StatusBadge } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

type Range = 7 | 30 | 90;
const RANGES: [Range, string][] = [
  [7, '7 أيام'],
  [30, '30 يوم'],
  [90, '90 يوم'],
];
const DAY_MS = 864e5;
const MAX_ROWS = 25;

/** Prototype `Sales()`: clicks + attributed orders for Pro, channel breakdown for Elite. */
export default function SalesScreen() {
  const insets = useSafeAreaInsets();
  const tier = activeTier(useMembership());
  const { ledger } = useSellerLedger();
  const [range, setRange] = useState<Range>(30);
  const [sel1, setSel1] = useState<number | null>(null);
  const [sel2, setSel2] = useState<number | null>(null);

  const data = useMemo(() => {
    if (!ledger) return null;
    const clicks = ledgerSeries(ledger, range, 'clicks');
    const orders = ledgerSeries(ledger, range, 'orders');
    const inRange = ledger.comms.filter((c) => (ledger.today.getTime() - c.placed.getTime()) / DAY_MS < range);
    const byChannel = CHANNELS.map((ch) => [ch, inRange.filter((c) => c.channel === ch).length] as const).sort(
      (a, b) => b[1] - a[1],
    );
    return {
      clicks,
      orders,
      inRange,
      byChannel,
      C: clicks.reduce((a, d) => a + d.v, 0),
      O: orders.reduce((a, d) => a + d.v, 0),
      earned: inRange.filter((c) => c.status !== 'cancelled').reduce((a, c) => a + c.amount, 0),
    };
  }, [ledger, range]);

  const pickRange = (r: Range) => {
    void Haptics.selectionAsync();
    setRange(r);
    setSel1(null);
    setSel2(null);
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.sh, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.navigate('/dashboard'))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          style={styles.iconbtn}>
          <Icon name="back" size={24} color={SD.ink} strokeWidth={2} />
        </Pressable>
        <View style={styles.flex}>
          <Text style={styles.h1}>التحليلات والمبيعات</Text>
          {tier >= 2 ? <Text style={styles.sub}>ضغطات وطلبات جاية من لينكاتك</Text> : null}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SimTag />

        {tier < 2 ? (
          <LockCard need={2} what="التحليلات المتقدمة" style={styles.lockTop} />
        ) : !data ? null : (
          <>
            <View style={styles.ranges}>
              {RANGES.map(([r, label]) => (
                <Pressable
                  key={r}
                  onPress={() => pickRange(r)}
                  accessibilityState={{ selected: range === r }}
                  style={[styles.range, range === r && styles.rangeOn]}>
                  <Text style={[styles.rangeText, range === r && styles.rangeTextOn]}>{label}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.kpis}>
              <View style={styles.kpiRow}>
                <Kpi icon="tap" fg={colors.cyan} bg="rgba(0,212,255,0.14)" label="ضغطات" value={fmt(data.C)} />
                <Kpi icon="pkg" fg="#C09BFF" bg={SD.violetSoft} label="طلبات منسوبة لك" value={fmt(data.O)} />
              </View>
              <View style={styles.kpiRow}>
                <Kpi
                  icon="target"
                  fg="#62E39F"
                  bg="#0E3222"
                  label="معدل التحويل"
                  value={`${(data.C ? (data.O / data.C) * 100 : 0).toFixed(1)}%`}
                />
                <Kpi
                  icon="coins"
                  fg={SD.earn}
                  bg="rgba(255,138,0,0.16)"
                  label="عمولات الفترة"
                  value={`${fmt(data.earned)} EGP`}
                />
              </View>
            </View>

            <ChartCard
              title="ضغطات اللينكات"
              data={data.clicks}
              total={data.C}
              unit="ضغطة"
              range={range}
              color={colors.cyan}
              selected={sel1}
              onSelect={setSel1}
            />
            <ChartCard
              title="الطلبات المنسوبة لك"
              data={data.orders}
              total={data.O}
              unit="طلب"
              range={range}
              color="#C09BFF"
              selected={sel2}
              onSelect={setSel2}
            />

            {tier < 3 ? (
              <LockCard need={3} what="تحليلات الحملات وقنوات المشاركة" style={styles.lockTop} />
            ) : (
              <View style={styles.card3}>
                <Text style={styles.h3}>الطلبات حسب مكان المشاركة</Text>
                <View style={styles.funnel}>
                  {data.byChannel.map(([ch, n]) => (
                    <View key={ch} style={styles.fn}>
                      <Text style={styles.fnLabel}>{ch}</Text>
                      <View style={styles.trk}>
                        <View
                          style={[
                            styles.trkFill,
                            { width: `${Math.max(3, (n / Math.max(data.byChannel[0][1], 1)) * 100)}%` },
                          ]}
                        />
                      </View>
                      <Text style={styles.fnValue}>{n}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.card3}>
              <View style={styles.h3Row}>
                <Text style={styles.h3Inline}>
                  الطلبات (<Text style={styles.num}>{data.inRange.length}</Text>)
                </Text>
                <Pressable
                  onPress={() => router.navigate('/earnings')}
                  hitSlop={8}
                  accessibilityRole="button"
                  style={styles.lnk}>
                  <Text style={styles.lnkText}>العمولات</Text>
                  <Icon name="fwd" size={14} color={SD.accent} strokeWidth={2} />
                </Pressable>
              </View>
              <Text style={styles.cap}>بيانات العملاء مخفية لحماية خصوصيتهم.</Text>
              {data.inRange.slice(0, MAX_ROWS).map((c, i, arr) => (
                <View key={c.id} style={[styles.row3, i === arr.length - 1 && styles.row3Last]}>
                  <Image source={c.product.imageUrl} style={styles.im} contentFit="cover" />
                  <View style={styles.tx}>
                    <Text style={styles.nm} numberOfLines={1}>
                      {c.product.nameAr}
                    </Text>
                    <Text style={styles.mt} numberOfLines={1}>
                      <Text style={styles.num}>{c.order}</Text> · {dshort(c.placed)} · عميل من {c.city}
                    </Text>
                    <Text style={styles.mt} numberOfLines={1}>
                      قيمة الطلب <Text style={styles.num}>{fmt(c.price)} EGP</Text>
                      {c.qty > 1 ? (
                        <>
                          {' '}
                          · <Text style={styles.num}>{c.qty}</Text> قطع
                        </>
                      ) : null}
                    </Text>
                  </View>
                  <View style={styles.amt}>
                    <Text style={[styles.amtText, c.status === 'cancelled' && styles.amtX]}>+{fmt(c.amount)} EGP</Text>
                    <StatusBadge status={c.status} />
                  </View>
                </View>
              ))}
              {data.inRange.length > MAX_ROWS ? (
                <Text style={[styles.cap, styles.more]}>
                  وكمان <Text style={styles.num}>{data.inRange.length - MAX_ROWS}</Text> طلب… (تجريبي)
                </Text>
              ) : null}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function ChartCard({
  title,
  data,
  total,
  unit,
  range,
  color,
  selected,
  onSelect,
}: {
  title: string;
  data: ChartPoint[];
  total: number;
  unit: string;
  range: Range;
  color: string;
  selected: number | null;
  onSelect: (i: number | null) => void;
}) {
  const sel = selected != null ? data[selected] : null;
  return (
    <View style={styles.card3}>
      <Text style={styles.h3}>{title}</Text>
      <View style={styles.readout}>
        <Text style={styles.readNum}>{fmt(sel ? sel.v : total)}</Text>
        <Text style={styles.readLab}>{sel ? `${unit}\n${period(sel)}` : `آخر ${range} يوم\nاضغط على أي عمود`}</Text>
      </View>
      <BarChart data={data} selected={selected} onSelect={onSelect} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SD.bg,
  },
  flex: {
    flex: 1,
  },
  sh: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  iconbtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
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
  num: {
    fontFamily: fonts.latinMedium,
  },
  content: {
    paddingBottom: 24,
  },
  lockTop: {
    marginTop: 12,
    marginHorizontal: 16,
  },
  ranges: {
    flexDirection: 'row-reverse',
    gap: 6,
    marginTop: 12,
    marginBottom: 10,
    paddingHorizontal: 16,
  },
  range: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: SD.border,
    justifyContent: 'center',
  },
  rangeOn: {
    backgroundColor: SD.ink,
    borderColor: SD.ink,
  },
  rangeText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: SD.muted,
  },
  rangeTextOn: {
    color: SD.bg,
  },
  kpis: {
    gap: 10,
    paddingHorizontal: 16,
  },
  kpiRow: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  card3: {
    marginTop: 12,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  h3: {
    marginBottom: 10,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
    textAlign: 'right',
  },
  h3Row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  h3Inline: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
  },
  lnk: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 2,
  },
  lnkText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: SD.accent,
  },
  cap: {
    marginBottom: 4,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  more: {
    marginTop: 8,
    textAlign: 'center',
  },
  readout: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
    minHeight: 40,
    marginBottom: 6,
  },
  readNum: {
    fontFamily: fonts.latinBold,
    fontSize: 24,
    lineHeight: 30,
    color: SD.ink,
  },
  readLab: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'left',
    writingDirection: 'rtl',
  },
  funnel: {
    gap: 8,
  },
  fn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  fnLabel: {
    width: 86,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  trk: {
    flex: 1,
    height: 22,
    borderRadius: 6,
    backgroundColor: SD.surface3,
    overflow: 'hidden',
    flexDirection: 'row-reverse',
  },
  trkFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: '#C09BFF',
  },
  fnValue: {
    width: 64,
    fontFamily: fonts.latinBold,
    fontSize: 13,
    lineHeight: 18,
    color: SD.ink,
    textAlign: 'left',
  },
  row3: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  row3Last: {
    borderBottomWidth: 0,
  },
  im: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  tx: {
    flex: 1,
    minWidth: 0,
  },
  nm: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
    textAlign: 'right',
  },
  mt: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  amt: {
    alignItems: 'flex-start',
    gap: 4,
  },
  amtText: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 18,
    color: SD.earn,
  },
  amtX: {
    color: SD.muted,
    textDecorationLine: 'line-through',
  },
});
