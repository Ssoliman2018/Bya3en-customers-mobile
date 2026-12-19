import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card, formStyles, PrimaryButton } from '@/components/ui/Form';
import { Icon, type IconName } from '@/components/ui/Icon';
import { signOut, useAddresses, useProfile } from '@/features/account/api';
import { useSession } from '@/features/account/session';
import { colors, fonts } from '@/theme';

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const session = useSession();

  return (
    <View style={formStyles.screen}>
      <View style={[styles.head, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>حسابي</Text>
      </View>
      {session === undefined ? (
        <View style={formStyles.center}>
          <ActivityIndicator color={colors.violet} />
        </View>
      ) : session ? (
        <SignedIn email={session.user.email ?? ''} />
      ) : (
        <SignedOut />
      )}
    </View>
  );
}

function SignedOut() {
  return (
    <View style={formStyles.content}>
      <Card>
        <Text style={styles.big}>أهلاً بيك في بياعين</Text>
        <Text style={formStyles.muted}>سجّل دخول عشان تطلب وتتابع طلباتك وتحفظ عناوينك.</Text>
        <PrimaryButton label="تسجيل الدخول" onPress={() => router.push('/auth/sign-in')} />
        <PrimaryButton label="حساب جديد" variant="outline" onPress={() => router.push('/auth/sign-up')} />
      </Card>
    </View>
  );
}

function SignedIn({ email }: { email: string }) {
  const profile = useProfile();
  const addresses = useAddresses();
  const p = profile.data;

  return (
    <ScrollView contentContainerStyle={formStyles.content}>
      <Card>
        <Text style={styles.big}>{p?.full_name ?? 'كمّل بياناتك'}</Text>
        <Text style={[formStyles.muted, styles.ltr]}>{email}</Text>
        {p?.phone ? <Text style={[formStyles.muted, styles.ltr]}>{p.phone}</Text> : null}
      </Card>

      <Card style={styles.menu}>
        <MenuRow
          icon="user"
          label={p ? 'تعديل بياناتي' : 'كمّل اسمك ورقم موبايلك'}
          onPress={() => router.push('/profile')}
        />
        <MenuRow
          icon="pin"
          label="عناويني"
          hint={addresses.data ? `${addresses.data.length} عنوان` : undefined}
          onPress={() => router.push('/addresses')}
        />
        <MenuRow icon="pkg" label="طلباتي" onPress={() => router.navigate('/orders')} last />
      </Card>

      <PrimaryButton label="تسجيل الخروج" variant="danger" onPress={() => void signOut()} />
    </ScrollView>
  );
}

function MenuRow({
  icon,
  label,
  hint,
  onPress,
  last,
}: {
  icon: IconName;
  label: string;
  hint?: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.row, !last && styles.rowLine]}>
      <Icon name={icon} size={20} color={colors.accentText} />
      <Text style={styles.rowLabel}>{label}</Text>
      {hint ? <Text style={formStyles.muted}>{hint}</Text> : null}
      <Icon name="fwd" size={18} color={colors.borderStrong} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 16, paddingBottom: 4 },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 26,
    lineHeight: 38,
    color: colors.ink,
    textAlign: 'right',
  },
  big: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    lineHeight: 28,
    color: colors.ink,
    textAlign: 'right',
  },
  ltr: { writingDirection: 'ltr' },
  menu: { paddingVertical: 4, gap: 0 },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  rowLine: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 14.5,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'right',
  },
});
