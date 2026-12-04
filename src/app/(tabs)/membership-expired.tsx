import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { dshort, fmt, ledgerTotals, useSellerLedger } from '@/features/seller/demo';
import { AFFILIATE_GRACE_DAYS, useMembership } from '@/features/seller/membership/model';
import { SD, STATUS, SimTag } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

function Rule({ off, children }: { off?: boolean; children: React.ReactNode }) {
  return (
    <View style={styles.rule}>
      <Icon name={off ? 'x' : 'check'} size={18} color={off ? STATUS.cancelled.fg : SD.earn} strokeWidth={2} />
      <Text style={styles.ruleText}>{children}</Text>
    </View>
  );
}

/** Prototype `Mexp()`: what keeps working and what pauses after the affiliate membership lapses. */
export default function MembershipExpiredScreen() {
  const insets = useSafeAreaInsets();
  const m = useMembership();
  const { ledger } = useSellerLedger();
  const t = useMemo(() => (ledger ? ledgerTotals(ledger) : null), [ledger]);
  const earned = t ? t.pending + t.confirmed + t.available : 0;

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
          <Text style={styles.h1}>عضويتك انتهت</Text>
          <Text style={styles.sub}>إيه اللي شغّال وإيه اللي متوقف</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SimTag />

        <View style={[styles.card3, styles.expc]}>
          <View style={styles.ico}>
            <Icon name="alert" size={30} color={STATUS.cancelled.fg} strokeWidth={2} />
          </View>
          <Text style={[styles.h3, styles.center]}>
            عضوية <Text style={styles.latin}>{m.name}</Text> انتهت {dshort(m.end)}
          </Text>
          <Text style={[styles.cap, styles.center]}>جدّد عشان ترجع تولّد لينكات جديدة.</Text>
        </View>

        <View style={styles.card3}>
          <Text style={styles.h3}>لسه شغّال</Text>
          <Rule>
            <Text style={styles.bold}>أرباحك المكتسبة محفوظة:</Text> <Text style={styles.num}>{fmt(earned)}</Text> EGP
            بتكمّل دورتها عادي ومش هتتلغي.
          </Rule>
          <Rule>
            <Text style={styles.bold}>السحب:</Text> تقدر تسحب رصيدك المتاح (
            <Text style={styles.num}>{fmt(t?.available ?? 0)}</Text> EGP) في أي وقت.
          </Rule>
          <Rule>
            <Text style={styles.bold}>سجل العمولات والطلبات</Text> متاح بالكامل.
          </Rule>
          {m.linkMode === 'grace' ? (
            <Rule>
              <Text style={styles.bold}>لينكاتك القديمة</Text> شغّالة بعمولة لحد {dshort(m.graceUntil)} (فترة سماح).
            </Rule>
          ) : null}
        </View>

        <View style={styles.card3}>
          <Text style={styles.h3}>متوقف لحد ما تجدد</Text>
          <Rule off>
            <Text style={styles.bold}>توليد لينكات جديدة</Text>
          </Rule>
          {m.linkMode === 'paused' ? (
            <Rule off>
              <Text style={styles.bold}>عمولات من لينكاتك القديمة:</Text> اللينكات بتفتح المنتجات للعملاء، بس الطلبات
              الجديدة مش بتتحسب لك.
            </Rule>
          ) : null}
          <Rule off>
            <Text style={styles.bold}>التحليلات المتقدمة وأدوات الترويج</Text> بتاعة الباقة
          </Rule>
          <Text style={styles.policy}>
            السياسة دي بتحددها بياعين وممكن تتغيّر. حالياً: سماح {AFFILIATE_GRACE_DAYS} أيام وبعدين إيقاف العمولات
            الجديدة.
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={() => router.navigate({ pathname: '/membership-checkout', params: { mode: 'renew' } })}
            style={({ pressed }) => [styles.btn, styles.earn, pressed && styles.pressed]}>
            <Icon name="ret" size={18} color={colors.navy} strokeWidth={2} />
            <Text style={[styles.btnText, { color: colors.navy }]}>جدّد {m.name}</Text>
          </Pressable>
          <Pressable
            onPress={() => router.navigate({ pathname: '/packages', params: { view: 'table' } })}
            style={({ pressed }) => [styles.btn, styles.secondary, pressed && styles.pressed]}>
            <Text style={[styles.btnText, { color: SD.accent }]}>قارن الباقات</Text>
          </Pressable>
        </View>
      </ScrollView>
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
  card3: {
    marginTop: 12,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  expc: {
    alignItems: 'center',
  },
  ico: {
    width: 64,
    height: 64,
    marginTop: 4,
    marginBottom: 8,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: STATUS.cancelled.bg,
  },
  h3: {
    marginBottom: 4,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
    textAlign: 'right',
  },
  center: {
    textAlign: 'center',
  },
  cap: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  latin: {
    fontFamily: fonts.latinBold,
  },
  bold: {
    fontFamily: fonts.bold,
    color: SD.ink,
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
    fontSize: 12.5,
    lineHeight: 20,
    color: SD.muted,
    textAlign: 'right',
  },
  policy: {
    marginTop: 6,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 19,
    color: SD.muted,
    textAlign: 'right',
  },
  actions: {
    gap: 8,
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  btn: {
    height: 52,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
  },
  earn: {
    backgroundColor: colors.orange,
  },
  secondary: {
    backgroundColor: SD.violetSoft,
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
});
