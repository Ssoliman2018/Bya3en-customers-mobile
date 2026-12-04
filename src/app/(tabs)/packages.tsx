import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { DashedBox } from '@/components/ui/DashedBox';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { dshort, fmt } from '@/features/seller/demo';
import { ComparePlans } from '@/features/seller/membership/ComparePlans';
import { type Package, useMembership } from '@/features/seller/membership/model';
import { PackageCards } from '@/features/seller/membership/PackageCards';
import { WhyUpgrade } from '@/features/seller/membership/WhyUpgrade';
import { SD, SimTag } from '@/features/seller/ui';
import { useMembershipStore } from '@/store/membership';
import { colors, fonts } from '@/theme';

type PkgView = 'cards' | 'table' | 'why';

const VIEWS: [PkgView, string][] = [
  ['cards', 'الباقات'],
  ['table', 'قارن المميزات'],
  ['why', 'ليه ترقي؟'],
];

export default function PackagesScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ view?: PkgView }>();
  const m = useMembership();
  const [view, setView] = useState<PkgView>(params.view ?? 'cards');
  const [prevParam, setPrevParam] = useState(params.view);
  const [down, setDown] = useState<Package | null>(null);
  const [toast, showToast] = useToast();
  const scroll = useRef<ScrollViewInstance>(null);
  const live = m.state !== 'expired';

  if (params.view !== prevParam) {
    setPrevParam(params.view);
    if (params.view) setView(params.view);
  }

  const pick = (v: PkgView) => {
    void Haptics.selectionAsync();
    setView(v);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const onBuy = (p: Package, mode: 'new' | 'upgrade') =>
    router.navigate({ pathname: '/membership-checkout', params: { pkg: p.id, mode } });

  const confirmDown = () => {
    if (!down) return;
    useMembershipStore.getState().setScheduled(down.tier);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast(`هتتحوّل لـ ${down.name} عند التجديد ${dshort(m.end)}`);
    setDown(null);
  };

  const cta = { onBuy, onDowngrade: setDown };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.sh, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.navigate('/membership'))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          style={styles.iconbtn}>
          <Icon name="back" size={24} color={SD.ink} strokeWidth={2} />
        </Pressable>
        <View style={styles.shText}>
          <Text style={styles.h1}>باقات العضوية</Text>
          <Text style={styles.sub}>كل الباقات بتتجدد كل 3 شهور</Text>
        </View>
      </View>

      <ScrollView ref={scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SimTag />

        <View style={styles.pseg} accessibilityRole="tablist">
          {VIEWS.map(([k, label]) => {
            const on = view === k;
            return (
              <Pressable
                key={k}
                onPress={() => pick(k)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[styles.seg, on && styles.segOn]}>
                <Text style={[styles.segText, on && styles.segTextOn]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        {view === 'cards' ? <PackageCards membership={m} onWhy={() => pick('why')} {...cta} /> : null}
        {view === 'table' ? <ComparePlans membership={m} {...cta} /> : null}
        {view === 'why' ? <WhyUpgrade membership={m} {...cta} /> : null}

        <DashedBox color={SD.borderStrong} radius={14} strokeWidth={1} style={styles.disc}>
          <Icon name="shield" size={16} color={SD.accent} strokeWidth={2} />
          <Text style={styles.discText}>
            <Text style={styles.bold}>بوضوح:</Text> العضوية بتفتح أدوات وتحليلات. نسبة العمولة ثابتة حسب المنتج في كل
            الباقات، ومفيش أي باقة بتضمن دخل أو مبيعات.
          </Text>
        </DashedBox>
        {live ? (
          <Text style={styles.cap}>الترقية فورية وبتدفع فرق الأيام الباقية بس. التخفيض بيتطبّق عند التجديد الجاي.</Text>
        ) : null}
      </ScrollView>

      <BottomSheet
        dark
        visible={!!down}
        onClose={() => setDown(null)}
        title={down ? `تخفيض لـ ${down.name}` : ''}
        headerAction={{ label: 'اقفل', onPress: () => setDown(null) }}
        footer={
          <View style={styles.footRow}>
            <Pressable
              onPress={() => setDown(null)}
              style={({ pressed }) => [styles.footBtn, styles.secondary, pressed && styles.pressed]}>
              <Text style={[styles.footText, { color: SD.accent }]}>رجوع</Text>
            </Pressable>
            <Pressable
              onPress={confirmDown}
              style={({ pressed }) => [styles.footBtn, styles.earn, pressed && styles.pressed]}>
              <Text style={[styles.footText, { color: colors.navy }]}>أكّد</Text>
            </Pressable>
          </View>
        }>
        {down ? (
          <>
            <Text style={styles.lead}>
              هتكمّل على {m.name} لحد {dshort(m.end)}، والتجديد الجاي هيبقى {down.name} بـ{' '}
              <Text style={styles.num}>{fmt(down.price)}</Text> EGP.
            </Text>
            <View style={styles.note}>
              <Text style={styles.noteText}>مميزات {m.name} الإضافية هتتقفل بعد التجديد. نسبة عمولتك مش هتتغيّر.</Text>
            </View>
          </>
        ) : null}
      </BottomSheet>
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
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: SD.bg,
  },
  iconbtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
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
  pseg: {
    flexDirection: 'row-reverse',
    marginTop: 4,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  seg: {
    flex: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  segOn: {
    backgroundColor: SD.ink,
  },
  segText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 18,
    color: SD.muted,
  },
  segTextOn: {
    color: SD.bg,
  },
  disc: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 16,
    marginHorizontal: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  discText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12.5,
    lineHeight: 20,
    color: SD.muted,
    textAlign: 'right',
  },
  bold: {
    fontFamily: fonts.bold,
    color: SD.ink,
  },
  cap: {
    marginTop: 10,
    marginHorizontal: 16,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  num: {
    fontFamily: fonts.latinBold,
  },
  lead: {
    marginBottom: 10,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 22,
    color: SD.soft,
    textAlign: 'right',
  },
  note: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: SD.surface3,
  },
  noteText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 19,
    color: SD.muted,
    textAlign: 'right',
  },
  footRow: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  footBtn: {
    flex: 1,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  secondary: {
    backgroundColor: SD.violetSoft,
  },
  earn: {
    backgroundColor: colors.orange,
  },
  footText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
});
