import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { dshort } from '@/features/seller/ledger';
import { AFFILIATE_GRACE_DAYS, type Membership, useMembership } from '@/features/seller/membership/model';
import { STATUS } from '@/features/seller/ui';
import { fonts } from '@/theme';

const OLD_LINKS = {
  active: '',
  grace: 'لينكاتك القديمة شغّالة بعمولة في فترة السماح.',
  paused: 'لينكاتك بتفتح المنتجات بس من غير عمولات جديدة.',
};

function Shell({
  tone,
  title,
  body,
  onPress,
}: {
  tone: 'warn' | 'err';
  title: string;
  body: string;
  onPress?: () => void;
}) {
  const c = tone === 'warn' ? STATUS.pending : STATUS.cancelled;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.mban, { backgroundColor: c.bg }, pressed && styles.pressed]}>
      <Icon name={tone === 'warn' ? 'clock' : 'alert'} size={18} color={c.fg} strokeWidth={2} />
      <View style={styles.tx}>
        <Text style={[styles.title, { color: c.fg }]}>{title}</Text>
        <Text style={[styles.body, { color: c.fg }]}>{body}</Text>
      </View>
      {onPress ? <Icon name="fwd" size={18} color={c.fg} strokeWidth={2} /> : null}
    </Pressable>
  );
}

/** Prototype `mbanner()`: expiring → عضويتي, expired → عضويتك انتهت. Renders nothing while active. */
export function MembershipBanner({ membership }: { membership?: Membership }) {
  const live = useMembership();
  const m = membership ?? live;
  // A paid package that ended in the last two weeks: say so once, links keep working on Starter.
  if (m.free && m.lapsed?.recent)
    return (
      <Shell
        tone="warn"
        title={`باقة ${m.lapsed.name} خلصت`}
        body="رجعت لـ Starter المجانية. لينكاتك وعمولاتك شغّالة عادي."
        onPress={() => router.navigate('/membership-expired')}
      />
    );
  if (m.state === 'active') return null;
  if (m.state === 'expiring')
    return (
      <Shell
        tone="warn"
        title={`عضويتك ${m.name} بتخلص بعد ${m.daysLeft} يوم`}
        body="جدّد عشان تفضل معاك أدواتها. لو خلصت بترجع لـ Starter، ولينكاتك وعمولاتك زي ما هي."
        onPress={() => router.navigate('/membership')}
      />
    );
  return (
    <Shell
      tone="err"
      title="عضويتك انتهت"
      body={`${OLD_LINKS[m.linkMode]} أرباحك المكتسبة محفوظة.`}
      onPress={() => router.navigate('/membership-expired')}
    />
  );
}

/** Prototype `linkModeNote()` on لينكاتي: what happens to existing links after expiry. */
export function LinkModeNote() {
  const m = useMembership();
  if (m.state !== 'expired') return null;
  const text =
    m.linkMode === 'grace'
      ? `لينكاتك القديمة شغّالة بعمولة لحد ${m.graceUntil ? dshort(m.graceUntil) : ''} (فترة سماح ${AFFILIATE_GRACE_DAYS} أيام). بعدها هتفتح المنتجات بس من غير عمولة لحد ما تجدد.`
      : 'لينكاتك القديمة بتفتح المنتجات للعملاء عادي، بس الطلبات الجديدة مش هتتحسب لك عمولة لحد ما تجدد.';
  return (
    <Shell
      tone="err"
      title="العضوية منتهية"
      body={`${text} العمولات اللي كسبتها قبل كده محفوظة ومش هتتلغي.`}
      onPress={() => router.navigate('/membership-expired')}
    />
  );
}

const styles = StyleSheet.create({
  mban: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 8,
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 16,
  },
  pressed: {
    opacity: 0.85,
  },
  tx: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'right',
  },
  body: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'right',
  },
});
