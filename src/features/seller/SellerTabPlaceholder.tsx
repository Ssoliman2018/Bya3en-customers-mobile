import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/Icon';
import { SD, SimTag } from '@/features/seller/ui';
import { fonts } from '@/theme';

type Props = {
  title: string;
  subtitle: string;
  icon: IconName;
};

/** Seller tabs that are not built yet keep the dark `.sh` header so the tab bar stays navigable. */
export function SellerTabPlaceholder({ title, subtitle, icon }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.sh, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.h1}>{title}</Text>
        <Text style={styles.sub}>{subtitle}</Text>
      </View>
      <SimTag />
      <View style={styles.card}>
        <View style={styles.icon}>
          <Icon name={icon} size={26} color={SD.accent} strokeWidth={2} />
        </View>
        <Text style={styles.cardTitle}>الشاشة دي جاية قريب</Text>
        <Text style={styles.cardText}>بنجهّزها في الخطوة الجاية من نسخة البيّاع.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SD.bg,
  },
  sh: {
    paddingHorizontal: 16,
    paddingBottom: 12,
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
  card: {
    marginHorizontal: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SD.violetSoft,
  },
  cardTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: SD.ink,
  },
  cardText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'center',
  },
});
