import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Switch } from '@/components/ui/Switch';
import { dshort, fmt } from '@/features/seller/demo';
import { FEATURES, PAY_METHODS, TIER_COLORS, TIER_NAMES, useMembership } from '@/features/seller/membership/model';
import { MembershipBanner } from '@/features/seller/membership/Banner';
import { SD, STATUS, SimTag } from '@/features/seller/ui';
import { type MembershipTest, useMembershipStore } from '@/store/membership';
import { useSellerStore } from '@/store/seller';
import { colors, fonts } from '@/theme';

const STATE_BADGE = {
  active: { ...STATUS.available, label: 'نشطة' },
  expiring: { ...STATUS.pending, label: 'قربت تخلص' },
  expired: { ...STATUS.cancelled, label: 'منتهية' },
};
const PAY_KIND = { new: 'اشتراك', renewal: 'تجديد', upgrade: 'ترقية' };
const AUTO_RENEW_FROM: Record<string, string> = { vf: 'فودافون كاش', ip: 'إنستاباي', bank: 'فودافون كاش' };
const TESTS: [Exclude<MembershipTest, null>, IconName, string][] = [
  ['soon', 'clock', 'خليها تخلص بعد 5 أيام'],
  ['grace', 'alert', 'انتهت من يومين (سماح)'],
  ['exp', 'x', 'انتهت بعد فترة السماح'],
];

export default function MembershipScreen() {
  const insets = useSafeAreaInsets();
  const m = useMembership();
  const test = useMembershipStore((s) => s.test);
  const payout = useSellerStore((s) => s.profile?.payoutMethod ?? 'vf');
  const changed = useMembershipStore((s) => s.charges.length > 0);
  const [c1, c2] = TIER_COLORS[m.tier];
  const badge = STATE_BADGE[m.state];
  const expired = m.state === 'expired';

  const toggleAuto = () => {
    void Haptics.selectionAsync();
    useMembershipStore.getState().setAutoRenew(!m.autoRenew);
  };
  const runTest = (k: MembershipTest) => {
    void Haptics.selectionAsync();
    useMembershipStore.getState().setTest(test === k ? null : k);
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.sh, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.navigate('/seller-account'))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          style={styles.iconbtn}>
          <Icon name="back" size={24} color={SD.ink} strokeWidth={2} />
        </Pressable>
        <View style={styles.shText}>
          <Text style={styles.h1}>عضويتي</Text>
          <Text style={styles.sub}>اشتراك البيّاع · بيتجدد كل 3 شهور</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SimTag />

        <View
          style={[
            styles.mcard,
            {
              backgroundImage: `radial-gradient(240px 200px at 0% 100%, ${c2}8C, transparent 70%), linear-gradient(150deg, ${c1}99, #0B0F2E)`,
              boxShadow: `0 0 0 1px ${c1}73, 0 14px 34px rgba(0,0,0,0.4)`,
            },
          ]}>
          <View style={styles.t1}>
            <View style={styles.tn}>
              <Icon name="crown" size={22} color={c1} strokeWidth={2} />
              <Text style={styles.tnText}>{m.name}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: badge.bg }]}>
              <Text style={[styles.badgeText, { color: badge.fg }]}>{badge.label}</Text>
            </View>
          </View>
          <Text style={styles.pr}>
            <Text style={styles.prBig}>{fmt(m.price)}</Text> EGP / <Text style={styles.num}>{m.days}</Text> يوم
          </Text>

          <View style={styles.dates}>
            <View style={styles.date}>
              <Icon name="calendar" size={14} color={SD.soft} strokeWidth={2} />
              <Text style={styles.dateText}>من {dshort(m.start)}</Text>
            </View>
            <Text style={styles.dateText}>لحد {dshort(m.end)}</Text>
          </View>
          <View style={styles.bar}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${expired ? 100 : (m.used / m.days) * 100}%`,
                  backgroundImage: `linear-gradient(90deg, ${c1}, ${c2})`,
                },
              ]}
            />
          </View>
          <Text style={styles.left}>
            {expired ? 'انتهت من ' : 'باقي '}
            <Text style={styles.leftNum}>{Math.abs(m.daysLeft)}</Text> يوم
          </Text>

          {m.scheduled && !expired ? (
            <View style={styles.sched}>
              <Icon name="clock" size={14} color="#FFFFFF" strokeWidth={2} />
              <Text style={styles.schedText}>
                هتتحوّل لـ <Text style={styles.schedBold}>{TIER_NAMES[m.scheduled]}</Text> عند التجديد {dshort(m.end)}
              </Text>
              <Pressable onPress={() => useMembershipStore.getState().setScheduled(null)} hitSlop={8}>
                <Text style={styles.schedCancel}>إلغاء</Text>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.acts}>
            <Pressable
              onPress={() => router.navigate({ pathname: '/membership-checkout', params: { mode: 'renew' } })}
              style={({ pressed }) => [styles.btn, styles.btnEarn, pressed && styles.pressed]}>
              <Icon name="ret" size={18} color={colors.navy} strokeWidth={2} />
              <Text style={[styles.btnText, { color: colors.navy }]}>{expired ? 'جدّد العضوية' : 'جدّد دلوقتي'}</Text>
            </Pressable>
            <Pressable
              onPress={() => router.navigate('/packages')}
              style={({ pressed }) => [styles.btn, styles.btnGhost, pressed && styles.pressed]}>
              <Icon name="crown" size={18} color="#FFFFFF" strokeWidth={2} />
              <Text style={[styles.btnText, { color: '#FFFFFF' }]}>غيّر الباقة</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={toggleAuto}
            accessibilityRole="switch"
            accessibilityState={{ checked: m.autoRenew }}
            style={styles.ar}>
            <Text style={styles.arText}>تجديد تلقائي من {AUTO_RENEW_FROM[payout]}</Text>
            <Switch on={m.autoRenew} color={colors.orange} />
          </Pressable>
        </View>

        <MembershipBanner membership={m} />

        <View style={styles.card3}>
          <Text style={styles.h3}>مميزات عضويتك</Text>
          <View style={styles.flist}>
            {FEATURES.map(([f, need]) => {
              const on = !expired && m.tier >= need;
              return (
                <View key={f} style={styles.feat}>
                  <Icon
                    name={on ? 'check' : 'lock'}
                    size={16}
                    color={on ? '#62E39F' : SD.muted}
                    strokeWidth={on ? 2.4 : 1.75}
                  />
                  <Text style={[styles.featText, on && styles.featOn]}>{f}</Text>
                  {on ? null : (
                    <View style={styles.em}>
                      <Text style={styles.emText}>{TIER_NAMES[need]}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
          <Text style={styles.capBottom}>
            نسبة العمولة بتتحدد حسب المنتج مش حسب العضوية. العضوية مابتضمنش دخل أو مبيعات.
          </Text>
        </View>

        <View style={styles.card3}>
          <Text style={styles.h3}>مدفوعات العضوية</Text>
          {m.payments.map((p, i) => (
            <View key={p.id} style={[styles.row, i === m.payments.length - 1 && styles.rowLast]}>
              <View style={styles.rowIc}>
                <Icon name="doc" size={20} color={SD.earn} strokeWidth={2} />
              </View>
              <View style={styles.rowTx}>
                <Text style={styles.rowName}>
                  {PAY_KIND[p.kind]} · {p.pkg}
                </Text>
                <Text style={styles.rowMeta}>
                  <Text style={styles.num}>{p.id}</Text> · {dshort(p.date)} · {PAY_METHODS[p.method]}
                </Text>
              </View>
              <View style={styles.rowAmt}>
                <Text style={styles.rowAmtText}>{fmt(p.amount)} EGP</Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: p.status === 'paid' ? STATUS.available.bg : STATUS.withdrawn.bg },
                  ]}>
                  <Text
                    style={[
                      styles.badgeText,
                      { color: p.status === 'paid' ? STATUS.available.fg : STATUS.withdrawn.fg },
                    ]}>
                    {p.status === 'paid' ? 'مدفوعة' : 'مستردة'}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.card3}>
          <Text style={styles.h3}>سجل العضوية</Text>
          {m.history.map((h, i) => (
            <View key={`${h.what}-${i}`} style={[styles.row, i === m.history.length - 1 && styles.rowLast]}>
              <View style={styles.rowTx}>
                <Text style={styles.rowName}>{h.what}</Text>
                <Text style={styles.rowMeta}>
                  {dshort(h.date)} · {h.pkg}
                </Text>
              </View>
              <Text style={styles.rowAmtText}>{fmt(h.amount)} EGP</Text>
            </View>
          ))}
        </View>

        <View style={styles.card3}>
          <View style={styles.h3Row}>
            <Text style={styles.h3}>اختبار الانتهاء</Text>
            <View style={[styles.badge, { backgroundColor: STATUS.withdrawn.bg }]}>
              <Text style={[styles.badgeText, { color: STATUS.withdrawn.fg }]}>للمراجعة</Text>
            </View>
          </View>
          <Text style={styles.cap}>بيغيّر تاريخ العضوية في النموذج عشان تشوف اللي بيحصل.</Text>
          <View style={styles.tests}>
            {TESTS.map(([k, icon, label]) => {
              const on = test === k;
              return (
                <Pressable
                  key={k}
                  onPress={() => runTest(k)}
                  accessibilityState={{ selected: on }}
                  style={[styles.test, on && styles.testOn]}>
                  <Icon name={icon} size={16} color={on ? SD.earn : SD.ink} strokeWidth={2} />
                  <Text style={[styles.testText, on && { color: SD.earn }]}>{label}</Text>
                </Pressable>
              );
            })}
            {test || changed ? (
              <Pressable onPress={() => useMembershipStore.getState().reset()} style={styles.test}>
                <Icon name="ret" size={16} color={SD.accent} strokeWidth={2} />
                <Text style={[styles.testText, { color: SD.accent }]}>رجّعها زي ما كانت</Text>
              </Pressable>
            ) : null}
          </View>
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
  num: {
    fontFamily: fonts.latinMedium,
  },
  mcard: {
    marginTop: 12,
    marginHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderRadius: 24,
    overflow: 'hidden',
  },
  t1: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  tnText: {
    fontFamily: fonts.latinBold,
    fontSize: 24,
    lineHeight: 30,
    color: '#FFFFFF',
  },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 16,
  },
  pr: {
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 22,
    color: SD.soft,
    textAlign: 'right',
  },
  prBig: {
    fontFamily: fonts.latinBold,
    fontSize: 18,
    color: '#FFFFFF',
  },
  dates: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  date: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.soft,
  },
  bar: {
    height: 8,
    marginTop: 6,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.12)',
    flexDirection: 'row-reverse',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
  },
  left: {
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.soft,
    textAlign: 'right',
  },
  leftNum: {
    fontFamily: fonts.latinBold,
    color: '#FFFFFF',
  },
  sched: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  schedText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: '#FFFFFF',
    textAlign: 'right',
  },
  schedBold: {
    fontFamily: fonts.latinBold,
  },
  schedCancel: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.earn,
  },
  acts: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginTop: 14,
  },
  btn: {
    flex: 1,
    height: 52,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
    borderRadius: 14,
  },
  btnEarn: {
    backgroundColor: colors.orange,
  },
  btnGhost: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  ar: {
    minHeight: 44,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  arText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
    color: SD.label,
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
  h3Row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  h3: {
    marginBottom: 8,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
    textAlign: 'right',
  },
  cap: {
    marginBottom: 8,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  capBottom: {
    marginTop: 10,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  flist: {
    gap: 6,
  },
  feat: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  featText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: SD.muted,
    textAlign: 'right',
  },
  featOn: {
    color: SD.ink,
  },
  em: {
    paddingHorizontal: 6,
    borderRadius: 6,
    backgroundColor: SD.surface3,
  },
  emText: {
    fontFamily: fonts.latinBold,
    fontSize: 11,
    lineHeight: 18,
    color: SD.muted,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  rowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  rowIc: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SD.surface3,
  },
  rowTx: {
    flex: 1,
    minWidth: 0,
  },
  rowName: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
    textAlign: 'right',
  },
  rowMeta: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
  },
  rowAmt: {
    alignItems: 'flex-start',
    gap: 4,
  },
  rowAmtText: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 18,
    color: SD.ink,
  },
  tests: {
    gap: 8,
  },
  test: {
    minHeight: 44,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface3,
  },
  testOn: {
    borderColor: colors.orange,
    backgroundColor: 'rgba(255,138,0,0.12)',
  },
  testText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
  },
});
