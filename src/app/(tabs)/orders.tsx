import { router } from 'expo-router';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formStyles, money, PrimaryButton } from '@/components/ui/Form';
import { Icon } from '@/components/ui/Icon';
import { useSession } from '@/features/account/session';
import { orderStage, useMyOrders } from '@/features/checkout/api';
import { colors, fonts, radius } from '@/theme';

const TONE_BG = {
  violet: colors.violetSoft,
  orange: colors.orangeSoft,
  green: '#E3F6EA',
  red: '#FDE7E5',
} as const;

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const session = useSession();

  return (
    <View style={formStyles.screen}>
      <View style={[styles.head, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>طلباتي</Text>
      </View>
      {session === undefined ? (
        <View style={formStyles.center}>
          <ActivityIndicator color={colors.violet} />
        </View>
      ) : !session ? (
        <View style={formStyles.center}>
          <Icon name="pkg" size={44} color={colors.borderStrong} />
          <Text style={formStyles.text}>سجّل دخول عشان تشوف طلباتك</Text>
          <PrimaryButton
            label="تسجيل الدخول"
            onPress={() =>
              router.push({
                pathname: '/auth/sign-in',
                params: { next: '/orders' },
              })
            }
            style={{ alignSelf: 'stretch' }}
          />
        </View>
      ) : (
        <OrderList />
      )}
    </View>
  );
}

function OrderList() {
  const orders = useMyOrders();

  if (orders.isPending) {
    return (
      <View style={formStyles.center}>
        <ActivityIndicator color={colors.violet} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={formStyles.content}
      refreshControl={<RefreshControl refreshing={orders.isRefetching} onRefresh={() => void orders.refetch()} />}>
      {orders.data?.length ? (
        orders.data.map((o) => {
          const stage = orderStage(o);
          const pieces = o.order_items.reduce((s, i) => s + i.qty, 0);
          return (
            <Pressable
              key={o.id}
              onPress={() => router.push({ pathname: '/order/[id]', params: { id: o.id } })}
              accessibilityRole="button"
              style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.code}>{o.code}</Text>
                <Text style={[styles.pill, { backgroundColor: TONE_BG[stage.tone] }]}>{stage.label}</Text>
              </View>
              <Text style={formStyles.muted} numberOfLines={1}>
                {o.order_items.map((i) => i.product_name_ar).join('، ')}
              </Text>
              <View style={styles.row}>
                <Text style={formStyles.muted}>
                  {new Date(o.created_at).toLocaleDateString('ar-EG')} · {pieces} قطعة
                </Text>
                <Text style={styles.total}>{money(o.total_egp)}</Text>
              </View>
            </Pressable>
          );
        })
      ) : (
        <View style={[formStyles.center, { paddingTop: 60 }]}>
          <Icon name="pkg" size={44} color={colors.borderStrong} />
          <Text style={formStyles.text}>لسه ما طلبتش حاجة</Text>
        </View>
      )}
    </ScrollView>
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
  card: {
    backgroundColor: colors.surface200,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 6,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  code: { fontFamily: fonts.latinBold, fontSize: 15, color: colors.ink },
  pill: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  total: { fontFamily: fonts.latinBold, fontSize: 15, color: colors.ink },
});
