import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Money, SD, STATUS } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

type TileProps = {
  icon: IconName;
  iconFg: string;
  iconBg: string;
  label: string;
  value: number;
  hidden: boolean;
  detail: string;
  wide?: boolean;
  onPress: () => void;
};

function Tile({ icon, iconFg, iconBg, label, value, hidden, detail, wide, onPress }: TileProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.t3, wide && styles.wide, pressed && styles.pressed]}>
      <View style={styles.k}>
        <View style={[styles.ki, { backgroundColor: iconBg }]}>
          <Icon name={icon} size={16} color={iconFg} strokeWidth={2} />
        </View>
        <Text style={styles.kText}>{label}</Text>
      </View>
      <View style={styles.v}>
        <Money value={value} size={24} unitSize={12} hidden={hidden} />
      </View>
      <Text style={styles.d}>{detail}</Text>
    </Pressable>
  );
}

type Props = {
  pending: number;
  pendingCount: number;
  total: number;
  sales: number;
  salesCount: number;
  hidden: boolean;
  onPending: () => void;
  onEarnings: () => void;
  onSales: () => void;
};

export function StatTiles(p: Props) {
  return (
    <View style={styles.tiles3}>
      <View style={styles.row}>
        <Tile
          icon="clock"
          iconFg={STATUS.pending.fg}
          iconBg={STATUS.pending.bg}
          label="عمولات معلّقة"
          value={p.pending}
          hidden={p.hidden}
          detail={`${p.pendingCount} طلب لسه ماوصلش`}
          onPress={p.onPending}
        />
        <Tile
          icon="coins"
          iconFg={SD.earn}
          iconBg="rgba(255,138,0,0.16)"
          label="إجمالي الأرباح"
          value={p.total}
          hidden={p.hidden}
          detail="من أول ما بدأت"
          onPress={p.onEarnings}
        />
      </View>
      <Tile
        wide
        icon="bag2"
        iconFg={SD.accent}
        iconBg={SD.violetSoft}
        label="إجمالي مبيعات الإحالة"
        value={p.sales}
        hidden={p.hidden}
        detail={`${p.salesCount} طلب اتعمل من لينكاتك · التجار هما اللي بيشحنوا ويسلّموا`}
        onPress={p.onSales}
      />
    </View>
  );
}

type Action = { icon: IconName; label: string; bg: string; fg: string; onPress: () => void };

export function QuickActions({
  onLinkGen,
  onLinks,
  onWithdraw,
}: {
  onLinkGen: () => void;
  onLinks: () => void;
  onWithdraw: () => void;
}) {
  const actions: Action[] = [
    { icon: 'link', label: 'ولّد لينك', bg: colors.orange, fg: colors.navy, onPress: onLinkGen },
    { icon: 'share', label: 'لينكاتي', bg: colors.violet, fg: '#FFFFFF', onPress: onLinks },
    { icon: 'wallet', label: 'اسحب أرباحك', bg: '#0E3222', fg: '#62E39F', onPress: onWithdraw },
  ];
  return (
    <View style={styles.qa3}>
      {actions.map((a) => (
        <Pressable
          key={a.label}
          onPress={a.onPress}
          accessibilityRole="button"
          style={({ pressed }) => [styles.qa, pressed && styles.pressed]}>
          <View style={[styles.qaIcon, { backgroundColor: a.bg }]}>
            <Icon name={a.icon} size={20} color={a.fg} strokeWidth={2} />
          </View>
          <Text style={styles.qaText}>{a.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tiles3: {
    gap: 10,
    marginTop: 12,
    marginHorizontal: 16,
  },
  row: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  t3: {
    flex: 1,
    gap: 4,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  wide: {
    flex: 0,
  },
  pressed: {
    opacity: 0.85,
  },
  k: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  ki: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kText: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  v: {
    marginTop: 4,
    alignItems: 'flex-end',
  },
  d: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  qa3: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginTop: 12,
    marginHorizontal: 16,
  },
  qa: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  qaIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qaText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 16,
    color: SD.ink,
  },
});
