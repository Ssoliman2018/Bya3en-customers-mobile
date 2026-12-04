import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DashedBox } from '@/components/ui/DashedBox';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { PrCard, PrRow, PrToggle, VerifiedBadge } from '@/features/seller/account/parts';
import { ProfileHero } from '@/features/seller/account/ProfileHero';
import { EditProfileSheet, LogoutSheet } from '@/features/seller/account/Sheets';
import { exitSellMode } from '@/features/seller/api';
import { dshort, useSellerLedger } from '@/features/seller/demo';
import { DEMO_SELLER_CODE, useSellerLinks } from '@/features/seller/links';
import { MembershipChip, ModeSwitch, SD, STATUS, SimTag } from '@/features/seller/ui';
import { payoutAccounts, useWithdrawals } from '@/features/seller/withdraw';
import { PayoutMethodList, WithdrawalRow } from '@/features/seller/WithdrawParts';
import { copyText } from '@/lib/clipboard';
import { type PayoutMethod, useSellerStore } from '@/store/seller';
import { type SellerChannel, type SellerNotif, useSellerSettings } from '@/store/sellerSettings';
import { colors, fonts } from '@/theme';

const DEMO = { name: 'أحمد محمود', phone: '010 1234 5482', governorate: 'القاهرة', joinedAt: new Date(2026, 6, 2) };

const NOTIFS: [SellerNotif, string, string][] = [
  ['newc', 'عمولة جديدة', 'أول ما حد يطلب من لينكك'],
  ['avail', 'عمولة بقت متاحة', 'لما فترة الـ 14 يوم تخلص'],
  ['wd', 'حالة طلب السحب', 'موافقة، تحويل، أو رفض'],
  ['hot', 'منتجات بعمولة عالية', 'ترشيحات أسبوعية لمنتجات تكسّب'],
  ['weekly', 'ملخص أسبوعي', 'ضغطات وطلبات وأرباح الأسبوع'],
];
const CHANS: [SellerChannel, string][] = [
  ['push', 'إشعارات التطبيق'],
  ['sms', 'رسائل SMS'],
  ['wa', 'واتساب'],
];

const CAN = ['تروّج لأي منتج مؤهل', 'تولّد لينكات وتشاركها في أي مكان', 'تتابع أرباحك وتسحبها'];
const CANNOT = [
  'تغيّر أسعار المنتجات',
  'تدير مخزون أو تعمل متجر خاص',
  'تشحن أو تسلّم طلبات',
  'تشوف بيانات العملاء الشخصية',
];

const FAQS: [string, string][] = [
  [
    'إزاي العمولة بتتحسب؟',
    'العمولة نسبة من سعر المنتج بعد الخصم ومن غير مصاريف الشحن. النسبة بتظهر على كل منتج قبل ما تولّد اللينك.',
  ],
  [
    'إمتى الطلب يتحسب لي؟',
    'لو العميل اشترى خلال 7 أيام من آخر ضغطة على لينك بيّاع. لو ضغط على لينك بيّاع تاني بعدك، الطلب بيتحسب للتاني.',
  ],
  [
    'ليه عمولتي متوقفة؟',
    'لو العميل فتح نزاع أو طلب استرجاع، العمولة بتتوقف لحد ما الإدارة تراجع. هتلاقي السبب مكتوب تحت العمولة.',
  ],
  ['السحب بياخد وقت قد إيه؟', 'فودافون كاش وإنستاباي خلال 24 ساعة من الموافقة، والتحويل البنكي من 2 لـ 3 أيام عمل.'],
];

const SUPPORT_EMAIL = 'support@bayya3een.app';

export default function SellerAccountScreen() {
  const insets = useSafeAreaInsets();
  const profile = useSellerStore((s) => s.profile);
  const updateProfile = useSellerStore((s) => s.updateProfile);
  const settings = useSellerSettings();
  const { ledger } = useSellerLedger();
  const links = useSellerLinks();
  const [toast, showToast] = useToast();
  const [editing, setEditing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [faq, setFaq] = useState<number | null>(null);

  const code = profile?.code ?? DEMO_SELLER_CODE;
  const name = profile?.name ?? DEMO.name;
  const phone = profile?.phoneMasked ?? DEMO.phone;
  const governorate = profile?.governorate ?? DEMO.governorate;
  const defMethod = profile?.payoutMethod ?? 'vf';
  const since = dshort(profile ? new Date(profile.joinedAt) : DEMO.joinedAt);
  const withdrawals = useWithdrawals().history.slice(0, 4);

  const accounts = payoutAccounts(profile);

  const soon = (what: string) => () => showToast(`${what} لسه تجريبي في النسخة دي`);
  const copy = async (text: string, done: string) => {
    if (await copyText(text)) showToast(done);
  };
  const pickMethod = (m: PayoutMethod) => {
    void Haptics.selectionAsync();
    updateProfile({ payoutMethod: m });
  };
  const logout = () => {
    setLoggingOut(false);
    exitSellMode();
    useSellerStore.getState().clear();
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.sh, { paddingTop: insets.top + 8 }]}>
        <View style={styles.shText}>
          <Text style={styles.h1}>حسابي</Text>
          <Text style={styles.sub}>حساب البيّاع</Text>
        </View>
        <ModeSwitch onShop={exitSellMode} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SimTag />

        <ProfileHero
          name={name}
          level="بيّاع برونزي"
          status={profile?.status ?? 'active'}
          affId={`AFF-${code}`}
          since={since}
          links={links.length}
          orders={ledger?.comms.length ?? 0}
          onCopyId={() => void copy(`AFF-${code}`, 'اتنسخ رقم البيّاع')}
        />
        <View style={styles.mchip}>
          <MembershipChip onPress={() => router.navigate('/membership')} />
        </View>

        <PrCard title="البيانات الشخصية" link={{ label: 'تعديل', onPress: () => setEditing(true) }}>
          <PrRow label="الاسم" value={name} />
          <PrRow label="رقم الموبايل" value={phone} latin extra={<VerifiedBadge />} />
          <PrRow label="المحافظة" value={governorate} />
          <PrRow label="البريد الإلكتروني" value="مش متضاف" muted onPress={soon('إضافة البريد')} />
          <Text style={styles.capBottom}>لتغيير رقم الموبايل لازم تكلّم الدعم عشان نتأكد إنه إنت.</Text>
        </PrCard>

        <PrCard title="طرق السحب" cap="اضغط على أي طريقة عشان تخليها الافتراضية.">
          <PayoutMethodList selected={defMethod} accounts={accounts} onSelect={pickMethod} variant="default" />
          <Pressable
            onPress={soon('إضافة طريقة سحب')}
            style={({ pressed }) => [styles.ghostBtn, pressed && styles.pressed]}>
            <Icon name="plus" size={16} color={SD.ink} strokeWidth={2} />
            <Text style={styles.ghostText}>أضف طريقة سحب</Text>
          </Pressable>
        </PrCard>

        <PrCard title="سجل السحب" link={{ label: 'طلب سحب', onPress: () => router.navigate('/withdraw') }}>
          {withdrawals.map((w, i) => (
            <WithdrawalRow key={w.id} w={w} last={i === withdrawals.length - 1} />
          ))}
        </PrCard>

        <PrCard title="إعدادات الحساب">
          <PrRow label="اللغة" value="العربية (مصر)" onPress={soon('تغيير اللغة')} />
          <PrRow label="كلمة السر" value="••••••••" latin onPress={soon('تغيير كلمة السر')} />
          <PrToggle
            label="التحقق بخطوتين"
            hint="كود على الموبايل عند تسجيل الدخول أو طلب السحب"
            on={settings.twofa}
            onToggle={() => settings.toggle('twofa')}
          />
          <PrToggle
            label="اخفي الأرصدة في اللوحة"
            hint="مفيد لو بتفتح التطبيق قدام حد"
            on={settings.hideBalances}
            last
            onToggle={() => settings.toggle('hideBalances')}
          />
        </PrCard>

        <PrCard title="الإشعارات">
          {NOTIFS.map(([k, label, hint], i) => (
            <PrToggle
              key={k}
              label={label}
              hint={hint}
              on={settings.notif[k]}
              last={i === NOTIFS.length - 1}
              onToggle={() => settings.toggleNotif(k)}
            />
          ))}
          <View style={styles.chans}>
            {CHANS.map(([k, label]) => {
              const on = settings.chan[k];
              return (
                <Pressable
                  key={k}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    settings.toggleChan(k);
                  }}
                  accessibilityState={{ selected: on }}
                  style={[styles.chan, on && styles.chanOn]}>
                  {on ? <Icon name="check" size={14} color={SD.earn} strokeWidth={2.4} /> : null}
                  <Text style={[styles.chanText, on && styles.chanTextOn]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        </PrCard>

        <PrCard title="قواعد البيّاعين" cap="إنت بتروّج بس. بياعين والتجار مسؤولين عن الباقي.">
          <View style={styles.can}>
            {CAN.map((t) => (
              <View key={t} style={[styles.canItem, { backgroundColor: STATUS.available.bg }]}>
                <Icon name="check" size={16} color={STATUS.available.fg} strokeWidth={2.4} />
                <Text style={[styles.canText, { color: STATUS.available.fg }]}>{t}</Text>
              </View>
            ))}
            {CANNOT.map((t) => (
              <View key={t} style={[styles.canItem, { backgroundColor: STATUS.cancelled.bg }]}>
                <Icon name="x" size={16} color={STATUS.cancelled.fg} strokeWidth={2.4} />
                <Text style={[styles.canText, { color: STATUS.cancelled.fg }]}>{t}</Text>
              </View>
            ))}
          </View>
        </PrCard>

        <PrCard title="المساعدة والدعم">
          {FAQS.map(([q, a], i) => {
            const open = faq === i;
            return (
              <View key={q} style={styles.faq}>
                <Pressable
                  onPress={() => setFaq(open ? null : i)}
                  accessibilityState={{ expanded: open }}
                  style={styles.faqBtn}>
                  <Text style={styles.faqQ}>{q}</Text>
                  <View style={open && styles.flip}>
                    <Icon name="down" size={16} color={SD.muted} strokeWidth={2} />
                  </View>
                </Pressable>
                {open ? <Text style={styles.faqA}>{a}</Text> : null}
              </View>
            );
          })}
          <View style={styles.sup}>
            <Pressable onPress={soon('واتساب الدعم')} style={[styles.supBtn, styles.supHalf]}>
              <View style={[styles.supIc, { backgroundColor: '#25A244' }]}>
                <Text style={styles.supIcText}>W</Text>
              </View>
              <Text style={styles.supText}>واتساب الدعم</Text>
            </Pressable>
            <Pressable onPress={soon('محادثة الدعم')} style={[styles.supBtn, styles.supHalf]}>
              <View style={[styles.supIc, { backgroundColor: colors.violet }]}>
                <Icon name="bell" size={15} color="#FFFFFF" strokeWidth={2} />
              </View>
              <Text style={styles.supText}>محادثة</Text>
            </Pressable>
            <Pressable onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} style={styles.supBtn}>
              <View style={[styles.supIc, { backgroundColor: '#0E3A5C' }]}>
                <Text style={styles.supIcText}>@</Text>
              </View>
              <Text style={[styles.supText, styles.latin]}>{SUPPORT_EMAIL}</Text>
            </Pressable>
          </View>
        </PrCard>

        <Pressable
          onPress={() => setLoggingOut(true)}
          style={({ pressed }) => [styles.logout, pressed && styles.pressed]}>
          <Icon name="out" size={18} color="#FF8F86" strokeWidth={2} />
          <Text style={styles.logoutText}>تسجيل الخروج</Text>
        </Pressable>

        <DashedBox color={SD.borderStrong} radius={14} strokeWidth={1} style={styles.footNote}>
          <Text style={styles.footText}>Bayya3een Prototype v0.3 · كل البيانات تجريبية · مفيش حساب حقيقي.</Text>
        </DashedBox>
      </ScrollView>

      <EditProfileSheet
        visible={editing}
        name={name}
        governorate={governorate}
        phone={phone}
        onClose={() => setEditing(false)}
        onSave={(v) => {
          updateProfile(v);
          setEditing(false);
          showToast('اتحفظت بياناتك');
        }}
      />
      <LogoutSheet visible={loggingOut} onClose={() => setLoggingOut(false)} onConfirm={logout} />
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
  content: {
    paddingBottom: 24,
  },
  mchip: {
    marginTop: -2,
  },
  capBottom: {
    marginTop: 8,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  latin: {
    fontFamily: fonts.latinSemibold,
  },
  lgText: {
    fontFamily: fonts.latinBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  ghostBtn: {
    height: 40,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: SD.borderStrong,
  },
  ghostText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: SD.ink,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  chans: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  chan: {
    height: 32,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  chanOn: {
    borderColor: colors.orange,
    backgroundColor: 'rgba(255,138,0,0.14)',
  },
  chanText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.ink,
  },
  chanTextOn: {
    color: SD.earn,
  },
  can: {
    gap: 6,
  },
  canItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  canText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'right',
  },
  faq: {
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  faqBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 11,
  },
  faqQ: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    lineHeight: 20,
    color: SD.ink,
    textAlign: 'right',
  },
  flip: {
    transform: [{ rotate: '180deg' }],
  },
  faqA: {
    marginBottom: 12,
    fontFamily: fonts.medium,
    fontSize: 12.5,
    lineHeight: 21,
    color: SD.muted,
    textAlign: 'right',
  },
  sup: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  supBtn: {
    width: '100%',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: SD.surface3,
  },
  supHalf: {
    width: undefined,
    flex: 1,
  },
  supIc: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supIcText: {
    fontFamily: fonts.latinBold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  supText: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    color: SD.ink,
  },
  logout: {
    height: 50,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,143,134,0.5)',
  },
  logoutText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: '#FF8F86',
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
