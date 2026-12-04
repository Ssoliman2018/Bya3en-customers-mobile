import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { SD } from '@/features/seller/ui';
import type { SellerProfile } from '@/store/seller';
import { fonts } from '@/theme';

const STATUS_LABEL: Record<SellerProfile['status'], [string, string]> = {
  active: ['حساب نشط', '#62E39F'],
  pending: ['قيد المراجعة', '#FFC266'],
  suspended: ['موقوف', '#FF8F86'],
  rejected: ['مرفوض', '#FF8F86'],
};

type Props = {
  name: string;
  level: string;
  status: SellerProfile['status'];
  affId: string;
  since: string;
  links: number;
  orders: number;
  onCopyId: () => void;
};

/** Prototype `.pf-hero`. */
export function ProfileHero({ name, level, status, affId, since, links, orders, onCopyId }: Props) {
  const [statusText, statusColor] = STATUS_LABEL[status];
  return (
    <View style={styles.hero}>
      <View style={styles.top}>
        <View style={styles.av}>
          <Text style={styles.avText}>{name.trim()[0] ?? 'ب'}</Text>
        </View>
        <View style={styles.who}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <View style={styles.lvl}>
            <Icon name="medal" size={14} color={SD.earn} strokeWidth={2} />
            <Text style={styles.lvlText}>
              {level} · <Text style={{ color: statusColor }}>● {statusText}</Text>
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        onPress={onCopyId}
        accessibilityLabel="انسخ رقم البيّاع"
        style={({ pressed }) => [styles.id, pressed && styles.pressed]}>
        <Text style={styles.idLabel}>رقم البيّاع (Affiliate ID)</Text>
        <Text style={styles.idValue}>{affId}</Text>
        <Icon name="copy" size={16} color={SD.earn} strokeWidth={2} />
      </Pressable>

      <View style={styles.st}>
        {[
          ['بيّاع من', since, false],
          ['لينكات', String(links), true],
          ['طلبات', String(orders), true],
        ].map(([label, value, latin]) => (
          <View key={label as string} style={styles.stItem}>
            <Text style={styles.stLabel}>{label}</Text>
            <Text style={[styles.stValue, latin ? styles.latin : null]}>{value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 12,
    marginTop: 12,
    marginHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderRadius: 24,
    backgroundImage:
      'radial-gradient(200px 160px at 0% 100%, rgba(230,43,217,0.45), transparent 70%), linear-gradient(150deg, #2A0A7A, #0B0F2E)',
    boxShadow: '0 0 0 1px rgba(0,212,255,0.3)',
  },
  top: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  av: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: 'linear-gradient(135deg, #7A00FF, #E62BD9)',
    boxShadow: '0 0 0 3px #0B0F2E, 0 0 0 5px rgba(255,138,0,0.6)',
  },
  avText: {
    fontFamily: fonts.extrabold,
    fontSize: 24,
    lineHeight: 32,
    color: '#FFFFFF',
  },
  who: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: fonts.extrabold,
    fontSize: 19,
    lineHeight: 28,
    color: '#FFFFFF',
    textAlign: 'right',
  },
  lvl: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  lvlText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.earn,
  },
  id: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  pressed: {
    opacity: 0.75,
  },
  idLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.soft,
  },
  idValue: {
    flex: 1,
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.5,
    color: '#FFFFFF',
    textAlign: 'left',
  },
  st: {
    flexDirection: 'row-reverse',
    gap: 6,
  },
  stItem: {
    flex: 1,
    padding: 6,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  stLabel: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    lineHeight: 14,
    color: SD.muted,
  },
  stValue: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  latin: {
    fontFamily: fonts.latinBold,
  },
});
