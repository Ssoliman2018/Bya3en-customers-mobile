import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { exitSellMode } from '@/features/seller/api';
import { CommissionRow } from '@/features/seller/CommissionRow';
import { AnalyticsBody } from '@/features/seller/dashboard/Analytics';
import { BalanceHero } from '@/features/seller/dashboard/BalanceHero';
import { DashHeader } from '@/features/seller/dashboard/DashHeader';
import { QuickActions, StatTiles } from '@/features/seller/dashboard/StatTiles';
import { fmt, ledgerTotals, useSellerLedger } from '@/features/seller/ledger';
import { MembershipBanner } from '@/features/seller/membership/Banner';
import { LockCard } from '@/features/seller/membership/LockCard';
import { activeTier, useMembership } from '@/features/seller/membership/model';
import { RichText } from '@/features/seller/onboarding/parts';
import { Accordion, MembershipChip, SD } from '@/features/seller/ui';
import { useWithdrawals } from '@/features/seller/withdraw';
import { useSellerStore } from '@/store/seller';
import { useSellerSettings } from '@/store/sellerSettings';
import { fonts } from '@/theme';

const rules = (holdDays: number, min: number): [IconName, string][] => [
  [
    'link',
    'الطلب بيتحسب لك لو العميل اشترى خلال **7 أيام** من آخر ضغطة على لينكك، ولو ضغط على لينك بيّاع تاني بعدك بيتحسب للتاني.',
  ],
  ['clock', `العمولة بتبقى **متاحة بعد ${holdDays} يوم** من التسليم، لو الطلب ما اتلغاش وما فيش طلب إرجاع مفتوح.`],
  ['wallet', `أقل مبلغ للسحب **${fmt(min)} EGP** على محفظة موبايل أو إنستاباي، بعد موافقة الإدارة.`],
];

export default function SellerDashboardScreen() {
  const profile = useSellerStore((s) => s.profile);
  const { ledger, isLoading, isError, refetch } = useSellerLedger();
  const totals = useMemo(() => (ledger ? ledgerTotals(ledger) : null), [ledger]);
  const hidden = useSellerSettings((s) => s.hideBalances);
  const [refreshing, setRefreshing] = useState(false);
  const withdrawals = useWithdrawals();
  const tier = activeTier(useMembership());

  const firstName = (profile?.name ?? 'أحمد محمود').split(' ')[0];

  const goTab = (path: '/promote' | '/links' | '/earnings' | '/seller-account') => router.navigate(path);
  const toggleHidden = () => {
    void Haptics.selectionAsync();
    useSellerSettings.getState().toggle('hideBalances');
  };
  const refresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <DashHeader
        firstName={firstName}
        level="بيّاع برونزي"
        hidden={hidden}
        onToggleHidden={toggleHidden}
        onShop={exitSellMode}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={SD.muted} />
        }>
        <MembershipChip onPress={() => router.navigate('/membership')} />
        <MembershipBanner />

        {isLoading ? (
          <View style={styles.state}>
            <ActivityIndicator color={SD.muted} />
          </View>
        ) : isError || !ledger || !totals ? (
          <Pressable style={styles.state} onPress={() => void refetch()}>
            <Text style={styles.stateText}>مش قادرين نحمّل أرقامك دلوقتي. اضغط عشان تحاول تاني.</Text>
          </Pressable>
        ) : (
          <>
            <BalanceHero
              available={withdrawals.available}
              incoming={totals.confirmed}
              nextAvailableOn={totals.nextAvailable?.availOn ?? null}
              hidden={hidden}
              onWithdraw={() => router.navigate('/withdraw')}
              onHistory={() => goTab('/earnings')}
            />

            <StatTiles
              pending={totals.pending}
              pendingCount={totals.pendingCount}
              total={totals.total}
              sales={totals.sales}
              salesCount={totals.salesCount}
              hidden={hidden}
              onPending={() => goTab('/earnings')}
              onEarnings={() => goTab('/earnings')}
              onSales={() => router.navigate('/sales')}
            />

            <QuickActions
              onLinkGen={() => router.navigate('/link-generator')}
              onLinks={() => goTab('/links')}
              onWithdraw={() => router.navigate('/withdraw')}
            />

            <View style={styles.card3}>
              <View style={styles.h3}>
                <Text style={styles.h3Text}>آخر العمولات</Text>
                <Pressable onPress={() => goTab('/earnings')} hitSlop={8} style={styles.lnk} accessibilityRole="button">
                  <Text style={styles.lnkText}>شوف الكل</Text>
                  <Icon name="fwd" size={14} color={SD.accent} strokeWidth={2} />
                </Pressable>
              </View>
              <View style={styles.cms}>
                {ledger.comms.slice(0, 3).map((c) => (
                  <CommissionRow
                    key={c.id}
                    c={c}
                    today={ledger.today}
                    onPress={() => router.push(`/product/${c.product.id}`)}
                  />
                ))}
              </View>
            </View>

            <Accordion
              icon="chart"
              title="التحليلات"
              summary={
                <>
                  ضغطات <Text style={styles.num}>{fmt(totals.clicks30)}</Text> · تحويل{' '}
                  <Text style={styles.num}>{totals.conv.toFixed(1)}%</Text> · آخر 30 يوم
                </>
              }>
              {tier < 2 ? (
                <LockCard need={2} what="التحليلات المتقدمة وتقارير أداء المنتجات" />
              ) : (
                <AnalyticsBody
                  ledger={ledger}
                  totals={totals}
                  onOpenProduct={(p) => router.navigate({ pathname: '/link-generator', params: { id: p.id } })}
                  onFullAnalytics={() => router.navigate('/sales')}
                />
              )}
            </Accordion>

            <Accordion
              icon="shield"
              title="قواعد العمولة"
              summary={`7 أيام للإحالة · ${ledger.balance.holdDays} يوم للإتاحة · سحب من ${fmt(ledger.balance.minWithdraw)}`}>
              {rules(ledger.balance.holdDays, ledger.balance.minWithdraw).map(([icon, text]) => (
                <View key={icon} style={styles.rule}>
                  <Icon name={icon} size={18} color={SD.earn} strokeWidth={2} />
                  <RichText text={text} style={styles.ruleText} boldStyle={{ color: SD.ink }} />
                </View>
              ))}
            </Accordion>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SD.bg,
  },
  scroll: {
    paddingTop: 4,
    paddingBottom: 24,
  },
  state: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  stateText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 21,
    color: SD.muted,
    textAlign: 'center',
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
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  h3Text: {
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
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.accent,
  },
  cms: {
    gap: 8,
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  rule: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 8,
  },
  ruleText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 19,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  cap: {
    marginTop: 6,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
});
