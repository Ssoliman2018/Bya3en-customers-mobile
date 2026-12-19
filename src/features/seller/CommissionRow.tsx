import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { RichText } from '@/features/seller/onboarding/parts';
import { type Commission, dshort, fmt } from '@/features/seller/ledger';
import { SD, STATUS, StatusBadge } from '@/features/seller/ui';
import { fonts } from '@/theme';

type Info = { icon: IconName; text: string; fg: string; bg?: string };

/** Prototype `availInfo()`: when (or why not) the commission becomes withdrawable. */
function availInfo(c: Commission, today: Date): Info {
  if (c.status === 'cancelled')
    return { icon: 'x', text: `**اتلغت:** ${c.reason ?? ''}`, fg: STATUS.cancelled.fg, bg: STATUS.cancelled.bg };
  if (c.hold) return { icon: 'shield', text: `**متوقفة:** ${c.hold}`, fg: STATUS.pending.fg, bg: STATUS.pending.bg };
  if (c.status === 'pending')
    return {
      icon: 'clock',
      text: `متوقع تتاح **${dshort(c.availOn)}** (لو اتسلّم ${dshort(c.delivered)})`,
      fg: STATUS.pending.fg,
    };
  if (c.status === 'confirmed') {
    const left = Math.ceil((c.availOn.getTime() - today.getTime()) / 864e5);
    return {
      icon: 'clock',
      text: `تتاح للسحب **${dshort(c.availOn)}** · فاضل ${left} يوم`,
      fg: STATUS.confirmed.fg,
    };
  }
  if (c.status === 'available')
    return { icon: 'wallet', text: `متاحة للسحب من **${dshort(c.availOn)}**`, fg: STATUS.available.fg };
  return {
    icon: 'out',
    text: `اتسحبت ${c.paidOn ? `**${dshort(c.paidOn)}** ` : ''}ضمن طلب ${c.wd ?? ''}`,
    fg: STATUS.withdrawn.fg,
  };
}

type Props = {
  c: Commission;
  today: Date;
  onPress: () => void;
  /** Inside a grouped history card (prototype `.hist .cm`). */
  flat?: boolean;
};

export function CommissionRow({ c, today, onPress, flat }: Props) {
  const info = availInfo(c, today);
  const cancelled = c.status === 'cancelled';
  return (
    <View style={[styles.cm, flat && styles.flat]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [styles.top, pressed && styles.pressed]}>
        <Image source={c.product.imageUrl} style={styles.im} contentFit="cover" transition={150} />
        <View style={styles.tx}>
          <Text style={styles.nm} numberOfLines={1}>
            {c.product.nameAr}
          </Text>
          <Text style={styles.ref}>
            طلب <Text style={styles.num}>{c.order}</Text> · {dshort(c.placed)}
          </Text>
          <Text style={styles.ref}>
            عمولة <Text style={styles.num}>{c.rate}%</Text> من <Text style={styles.num}>{fmt(c.price)} EGP</Text>
          </Text>
        </View>
        <View style={styles.amt}>
          <Text style={[styles.amtText, cancelled ? styles.amtX : styles.amtEarn]}>+{fmt(c.amount)} EGP</Text>
          <StatusBadge status={c.status} />
        </View>
      </Pressable>
      <View style={[styles.info, info.bg ? { backgroundColor: info.bg } : null]}>
        <Icon name={info.icon} size={14} color={info.fg} strokeWidth={2} />
        <RichText
          text={info.text}
          style={[styles.infoText, info.bg ? { color: info.fg } : null]}
          boldStyle={info.bg ? { color: info.fg } : { color: SD.ink }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cm: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
    overflow: 'hidden',
  },
  flat: {
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
  },
  top: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 10,
    padding: 10,
  },
  pressed: {
    opacity: 0.85,
  },
  im: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  tx: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  nm: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
    textAlign: 'right',
  },
  ref: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  amt: {
    alignItems: 'flex-start',
    gap: 4,
  },
  amtText: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 18,
  },
  amtEarn: {
    color: SD.earn,
  },
  amtX: {
    color: SD.muted,
    textDecorationLine: 'line-through',
  },
  info: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderTopColor: SD.border,
  },
  infoText: {
    flex: 1,
    marginTop: -1,
    fontFamily: fonts.medium,
    fontSize: 12.5,
    lineHeight: 19,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
