import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DashedBox } from '@/components/ui/DashedBox';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { useSession } from '@/features/account/session';
import { PrCard, PrRow, PrToggle } from '@/features/seller/account/parts';
import { ProfileHero } from '@/features/seller/account/ProfileHero';
import { EditProfileSheet, LogoutSheet, PayoutSheet } from '@/features/seller/account/Sheets';
import { exitSellMode, loadSellerProfile } from '@/features/seller/api';
import { dshort, useSellerLedger } from '@/features/seller/ledger';
import { useSellerLinks } from '@/features/seller/links';
import { MembershipChip, ModeSwitch, SD, STATUS } from '@/features/seller/ui';
import { WithdrawError, payoutAccounts, useUpdatePayout, useWithdrawals } from '@/features/seller/withdraw';
import { PayoutMethodList, WithdrawalRow } from '@/features/seller/WithdrawParts';
import { copyText } from '@/lib/clipboard';
import { supabase } from '@/lib/supabase';
import { type PayoutMethod, useSellerStore } from '@/store/seller';
import { type SellerChannel, type SellerNotif, useSellerSettings } from '@/store/sellerSettings';
import { colors, fonts } from '@/theme';

const NOTIFS: [SellerNotif, string, string][] = [
  ['newc', 'عمولة جديدة', 'أول ما حد يطلب من لينكك'],
  ['avail', 'عمولة بقت متاحة', 'لما فترة الإرجاع تخلص'],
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
    'العمولة نسبة من سعر المنتج الأصلي، من غير الشحن ورسوم الخدمة. النسبة بتظهر على كل منتج قبل ما تولّد اللينك، ولو القطعة اترجعت عمولتها بتتلغي.',
  ],
  [
    'إمتى الطلب يتحسب لي؟',
    'لو العميل اشترى خلال 7 أيام من آخر ضغطة على لينك بيّاع. لو ضغط على لينك بيّاع تاني بعدك، الطلب بيتحسب للتاني.',
  ],
  ['السحب بياخد وقت قد إيه؟', 'المحفظة وإنستاباي خلال 24 ساعة من موافقة الإدارة، ورقم العملية بيظهر في سجل السحب.'],
];

const SUPPORT_EMAIL = 'support@bayya3een.app';

export default function SellerAccountScreen() {
  const insets = useSafeAreaInsets();
  const profile = useSellerStore((s) => s.profile);
  const email = useSession()?.user.email ?? null;
  const settings = useSellerSettings();
  const { ledger } = useSellerLedger();
  const { links } = useSellerLinks();
  const payout = useUpdatePayout();
  const [changingPayout, setChangingPayout] = useState(false);
  const [payoutError, setPayoutError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [toast, showToast] = useToast();
  const [editing, setEditing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [faq, setFaq] = useState<number | null>(null);

  const code = profile?.code ?? '';
  const name = profile?.name ?? '';
  const phone = profile?.phoneMasked ?? '';
  const governorate = profile?.governorate ?? '';
  const defMethod = profile?.payoutMethod ?? 'vf';
  const since = profile ? dshort(new Date(profile.joinedAt)) : '';
  const withdrawals = useWithdrawals().history.slice(0, 4);

  const accounts = payoutAccounts(profile);

  const soon = (what: string) => () => showToast(`${what} لسه تجريبي في النسخة دي`);
  const copy = async (text: string, done: string) => {
    if (await copyText(text)) showToast(done);
  };
  const pickMethod = (_m: PayoutMethod) => {
    void Haptics.selectionAsync();
    setPayoutError(null);
    setChangingPayout(true);
  };
  const savePayout = async (v: { method: PayoutMethod; account: string }) => {
    setPayoutError(null);
    try {
      await payout.mutateAsync(v);
      setChangingPayout(false);
      showToast('اتغيّر حساب السحب');
    } catch (e) {
      setPayoutError(e instanceof WithdrawError ? e.message : 'ما قدرناش نغيّر الحساب، جرّب تاني.');
    }
  };
  const saveProfile = async (v: { name: string; governorate: string }) => {
    setSavingProfile(true);
    const { error } = await supabase.rpc('update_my_affiliate_profile', {
      p_name: v.name,
      p_governorate: v.governorate,
    });
    setSavingProfile(false);
    if (error) {
      showToast(error.message === 'invalid_name' ? 'اكتب اسمك بالكامل.' : 'ما قدرناش نحفظ، جرّب تاني.');
      return;
    }
    await loadSellerProfile();
    setEditing(false);
    showToast('اتحفظت بياناتك');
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
          <PrRow label="رقم الموبايل" value={phone} latin />
          <PrRow label="المحافظة" value={governorate} />
          <PrRow label="البريد الإلكتروني" value={email ?? '—'} latin />
          <Text style={styles.capBottom}>لتغيير رقم الموبايل لازم تكلّم الدعم عشان نتأكد إنه إنت.</Text>
        </PrCard>

        <PrCard title="حساب السحب" cap="فلوسك بتتحوّل على الحساب ده بس.">
          <PayoutMethodList selected={defMethod} accounts={accounts} onSelect={pickMethod} variant="default" />
          <Pressable
            onPress={() => pickMethod(defMethod)}
            style={({ pressed }) => [styles.ghostBtn, pressed && styles.pressed]}>
            <Icon name="wallet" size={16} color={SD.ink} strokeWidth={2} />
            <Text style={styles.ghostText}>غيّر حساب السحب</Text>
          </Pressable>
        </PrCard>

        <PrCard
          title="سجل السحب"
          link={{
            label: 'طلب سحب',
            onPress: () => router.navigate('/withdraw'),
          }}>
          {withdrawals.length ? (
            withdrawals.map((w, i) => <WithdrawalRow key={w.id} w={w} last={i === withdrawals.length - 1} />)
          ) : (
            <Text style={styles.capBottom}>لسه ما طلبتش سحب.</Text>
          )}
        </PrCard>

        <PrCard title="إعدادات الحساب">
          <PrRow label="اللغة" value="العربية (مصر)" onPress={soon('تغيير اللغة')} />
          <PrRow label="كلمة السر" value="••••••••" latin onPress={soon('تغيير كلمة السر')} />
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
          <Text style={styles.footText}>اختيارات الإشعارات محفوظة على الموبايل ده بس لحد ما الإشعارات تتوصّل.</Text>
        </DashedBox>
      </ScrollView>

      <EditProfileSheet
        visible={editing}
        name={name}
        governorate={governorate}
        phone={phone}
        onClose={() => setEditing(false)}
        onSave={(v) => {
          if (!savingProfile) void saveProfile(v);
        }}
      />
      <PayoutSheet
        visible={changingPayout}
        method={defMethod}
        busy={payout.isPending}
        error={payoutError}
        onClose={() => setChangingPayout(false)}
        onSave={(v) => void savePayout(v)}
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
