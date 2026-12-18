import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Fragment, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/ui/Chip';
import { DashedBox } from '@/components/ui/DashedBox';
import { Icon } from '@/components/ui/Icon';
import { exitSellMode } from '@/features/seller/api';
import { CommissionRow } from '@/features/seller/CommissionRow';
import { type Commission, type CommissionStatus, MONTHS, fmt, useSellerLedger } from '@/features/seller/ledger';
import { Timeline } from '@/features/seller/earnings/Timeline';
import { ModeSwitch, SD, STATUS, StatusBadge } from '@/features/seller/ui';
import { useWithdrawals } from '@/features/seller/withdraw';
import { colors, fonts } from '@/theme';

type Filter = CommissionStatus | 'all';
type Range = 'all' | 30 | 90;

const statusRows = (holdDays: number): [CommissionStatus, string][] => [
  ['pending', 'طلبات لسه ماوصلتش'],
  ['confirmed', `اتسلّمت · فترة الـ ${holdDays} يوم شغّالة`],
  ['available', 'جاهزة تسحبها'],
  ['withdrawn', 'اتحوّلت لك'],
  ['cancelled', 'طلبات اتلغت أو اترجعت'],
];
const FILTERS: Filter[] = ['all', 'pending', 'confirmed', 'available', 'withdrawn', 'cancelled'];
const RANGES: [Range, string][] = [
  ['all', 'كل الفترات'],
  [30, 'آخر 30 يوم'],
  [90, 'آخر 90 يوم'],
];

const sumAmount = (cs: Commission[]) => cs.reduce((s, c) => (c.status === 'cancelled' ? s : s + c.amount), 0);

export default function EarningsScreen() {
  const insets = useSafeAreaInsets();
  const { ledger, isLoading, isError, refetch } = useSellerLedger();
  const [filter, setFilter] = useState<Filter>('all');
  const [range, setRange] = useState<Range>('all');
  const [open, setOpen] = useState<string | null>(null);
  const withdrawals = useWithdrawals();

  const byStatus = useMemo(() => {
    const out = { pending: 0, confirmed: 0, available: 0, withdrawn: 0, cancelled: 0 } as Record<
      CommissionStatus,
      number
    >;
    for (const c of ledger?.comms ?? []) out[c.status] += c.amount;
    // Withdrawals take money out of the balance, not out of single commissions.
    if (ledger) {
      out.withdrawn = ledger.balance.withdrawn + ledger.balance.requested;
      out.available = Math.max(0, ledger.balance.balance);
    }
    return out;
  }, [ledger]);
  const max = Math.max(...Object.values(byStatus), 1);

  const list = useMemo(() => {
    if (!ledger) return [];
    const today = ledger.today.getTime();
    return ledger.comms.filter(
      (c) =>
        (filter === 'all' || c.status === filter) && (range === 'all' || (today - c.placed.getTime()) / 864e5 < range),
    );
  }, [ledger, filter, range]);

  const groups = useMemo(() => {
    const out: { key: string; items: Commission[]; sum: number }[] = [];
    for (const c of list) {
      const key = `${MONTHS[c.placed.getMonth()]} ${c.placed.getFullYear()}`;
      let g = out[out.length - 1];
      if (g?.key !== key) {
        g = { key, items: [], sum: 0 };
        out.push(g);
      }
      g.items.push(c);
      if (c.status !== 'cancelled') g.sum += c.amount;
    }
    return out;
  }, [list]);

  const pick = (fn: () => void) => {
    void Haptics.selectionAsync();
    setOpen(null);
    fn();
  };

  const withdraw = () => router.navigate('/withdraw');

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.sh, { paddingTop: insets.top + 8 }]}>
        <View style={styles.shText}>
          <Text style={styles.h1}>أرباحي</Text>
          <Text style={styles.sub}>كل عمولاتك وحالة كل واحدة</Text>
        </View>
        <ModeSwitch onShop={exitSellMode} />
      </View>

      {!ledger ? (
        <View style={styles.state}>
          {isLoading ? (
            <ActivityIndicator color={SD.muted} />
          ) : (
            <Pressable onPress={() => void refetch()} style={styles.stateBox}>
              <Text style={styles.emptyTitle}>{isError ? 'مش قادرين نحمّل أرباحك' : 'مفيش عمولات لسه'}</Text>
              <Text style={styles.emptyText}>اضغط عشان تحاول تاني.</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.wbal}>
            <View>
              <Text style={styles.wbalLabel}>متاح للسحب</Text>
              <Text style={styles.wbalAmount}>
                <Text style={styles.wbalUnit}>EGP </Text>
                {fmt(withdrawals.available)}
              </Text>
            </View>
            <Pressable onPress={withdraw} style={({ pressed }) => [styles.wbalBtn, pressed && styles.pressed]}>
              <Icon name="wallet" size={18} color={colors.navy} strokeWidth={2} />
              <Text style={styles.wbalBtnText}>اسحب</Text>
            </Pressable>
          </View>

          <View style={styles.card3}>
            <Text style={styles.h3}>حالة العمولات</Text>
            <Text style={styles.cap}>اضغط على أي حالة عشان تفلتر السجل.</Text>
            <View style={styles.stsum}>
              {statusRows(ledger?.balance.holdDays ?? 21).map(([s, hint]) => (
                <Pressable
                  key={s}
                  onPress={() => pick(() => setFilter(filter === s ? 'all' : s))}
                  accessibilityRole="button"
                  accessibilityState={{ selected: filter === s }}
                  style={[styles.sts, filter === s && styles.stsOn]}>
                  <StatusBadge status={s} />
                  <View style={styles.stsMid}>
                    <View style={styles.trk}>
                      <View style={[styles.trkFill, { width: `${Math.max(2, (byStatus[s] / max) * 100)}%` }]} />
                    </View>
                    <Text style={styles.stsHint}>{hint}</Text>
                  </View>
                  <View>
                    <Text style={styles.stsValue}>{fmt(byStatus[s])}</Text>
                    <Text style={styles.stsUnit}>EGP</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          <FlatList
            data={FILTERS}
            horizontal
            inverted
            showsHorizontalScrollIndicator={false}
            keyExtractor={(f) => f}
            contentContainerStyle={styles.hrow}
            renderItem={({ item }) => (
              <Chip
                dark
                small
                label={item === 'all' ? 'الكل' : STATUS[item].label}
                on={filter === item}
                onPress={() => pick(() => setFilter(item))}
              />
            )}
          />
          <FlatList
            data={RANGES}
            horizontal
            inverted
            showsHorizontalScrollIndicator={false}
            keyExtractor={([k]) => String(k)}
            contentContainerStyle={styles.hrow}
            renderItem={({ item: [k, label] }) => (
              <Chip dark small label={label} on={range === k} onPress={() => pick(() => setRange(k))} />
            )}
          />

          <View style={styles.cntRow}>
            <Text style={styles.cntText}>
              <Text style={styles.num}>{list.length}</Text> عمولة
            </Text>
            <Text style={styles.cntText}>
              إجمالي <Text style={styles.cntSum}>{fmt(sumAmount(list))} EGP</Text>
            </Text>
          </View>

          {groups.length ? (
            groups.map((g) => (
              <Fragment key={g.key}>
                <Text style={styles.histG}>
                  {g.key} · <Text style={styles.num}>{fmt(g.sum)} EGP</Text>
                </Text>
                <View style={styles.hist}>
                  {g.items.map((c, i) => (
                    <View key={c.id} style={[styles.hx, i === g.items.length - 1 && styles.hxLast]}>
                      <CommissionRow
                        c={c}
                        today={ledger.today}
                        flat
                        onPress={() => setOpen((o) => (o === c.id ? null : c.id))}
                      />
                      {open === c.id ? <Timeline c={c} today={ledger.today} /> : null}
                    </View>
                  ))}
                </View>
              </Fragment>
            ))
          ) : (
            <View style={styles.empty}>
              <View style={styles.emptyIc}>
                <Icon name="coins" size={34} color={SD.accent} />
              </View>
              <Text style={styles.emptyTitle}>مفيش عمولات بالحالة دي</Text>
              <Text style={styles.emptyText}>جرّب فلتر تاني.</Text>
            </View>
          )}

          <DashedBox color={SD.borderStrong} radius={14} strokeWidth={1} style={styles.footNote}>
            <Text style={styles.footText}>
              العمولة بتبقى مؤكدة لما الطلب يتسلّم، ومتاحة للسحب بعد {ledger?.balance.holdDays ?? 21} يوم من التسليم.
              المرتجع بيلغي عمولة القطع اللي رجعت.
            </Text>
          </DashedBox>
        </ScrollView>
      )}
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
  content: {
    paddingBottom: 24,
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateBox: {
    alignItems: 'center',
    padding: 24,
  },
  wbal: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginHorizontal: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundImage: 'linear-gradient(135deg, #2A0A7A, #0B0F2E)',
    boxShadow: '0 0 0 1px rgba(0,212,255,0.3)',
  },
  wbalLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.soft,
    textAlign: 'right',
  },
  wbalAmount: {
    fontFamily: fonts.latinBold,
    fontSize: 26,
    lineHeight: 32,
    color: '#FFFFFF',
    textAlign: 'right',
  },
  wbalUnit: {
    fontSize: 12,
    color: SD.earn,
  },
  wbalBtn: {
    minHeight: 40,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.orange,
  },
  wbalBtnText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.navy,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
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
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
    textAlign: 'right',
  },
  cap: {
    marginTop: 4,
    marginBottom: 8,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  stsum: {
    gap: 2,
  },
  sts: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 12,
  },
  stsOn: {
    backgroundColor: SD.surface3,
  },
  stsMid: {
    flex: 1,
    gap: 4,
  },
  trk: {
    height: 6,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: SD.surface3,
  },
  trkFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: SD.muted,
  },
  stsHint: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
  },
  stsValue: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 18,
    color: SD.ink,
    textAlign: 'left',
  },
  stsUnit: {
    fontFamily: fonts.medium,
    fontSize: 10,
    lineHeight: 14,
    color: SD.muted,
    textAlign: 'left',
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
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  cntText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
  },
  cntSum: {
    fontFamily: fonts.latinBold,
    color: SD.earn,
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  histG: {
    paddingTop: 14,
    paddingBottom: 4,
    paddingHorizontal: 16,
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  hist: {
    marginHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
    overflow: 'hidden',
  },
  hx: {
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  hxLast: {
    borderBottomWidth: 0,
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
    textAlign: 'center',
  },
  emptyText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 22,
    color: SD.muted,
    textAlign: 'center',
  },
  footNote: {
    marginTop: 24,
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
