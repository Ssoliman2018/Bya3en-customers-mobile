import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { fmt } from '@/features/seller/ledger';
import { FEATURES, type Membership, PACKAGES } from '@/features/seller/membership/model';
import { type CtaHandlers, PackageCta } from '@/features/seller/membership/PackageCta';
import { SD, STATUS } from '@/features/seller/ui';
import { fonts } from '@/theme';

/** Mpk "قارن المميزات" view: `.cmp` feature × package table. */
export function ComparePlans({ membership, ...cta }: CtaHandlers & { membership: Membership }) {
  return (
    <View style={styles.card}>
      <View style={styles.tr}>
        <View style={styles.label} />
        {PACKAGES.map((p) => (
          <View key={p.id} style={styles.cell}>
            <Text style={styles.th}>{p.name}</Text>
            <Text style={styles.thSmall}>{fmt(p.price)}</Text>
          </View>
        ))}
      </View>
      {FEATURES.map(([f, need]) => (
        <View key={f} style={[styles.tr, styles.trBorder]}>
          <Text style={[styles.label, styles.labelText]}>{f}</Text>
          {PACKAGES.map((p) => (
            <View key={p.id} style={styles.cell}>
              {p.tier >= need ? (
                <View style={styles.yes}>
                  <Icon name="check" size={13} color={STATUS.available.fg} strokeWidth={2.6} />
                </View>
              ) : (
                <Text style={styles.no}>—</Text>
              )}
            </View>
          ))}
        </View>
      ))}
      <View style={[styles.tr, styles.trBorder]}>
        <Text style={[styles.label, styles.labelText]}>نسبة العمولة</Text>
        {PACKAGES.map((p) => (
          <View key={p.id} style={styles.cell}>
            <Text style={styles.small}>حسب المنتج</Text>
          </View>
        ))}
      </View>
      <View style={styles.ctas}>
        {PACKAGES.map((p) => (
          <View key={p.id} style={styles.ctaCell}>
            <PackageCta pkg={p} membership={membership} compact {...cta} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  tr: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  trBorder: {
    borderTopWidth: 1,
    borderTopColor: SD.border,
  },
  label: {
    flex: 1.6,
  },
  labelText: {
    paddingVertical: 7,
    paddingLeft: 6,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
  },
  th: {
    fontFamily: fonts.latinBold,
    fontSize: 13,
    lineHeight: 16,
    color: SD.ink,
  },
  thSmall: {
    fontFamily: fonts.latinSemibold,
    fontSize: 10.5,
    lineHeight: 14,
    color: SD.muted,
  },
  yes: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: STATUS.available.bg,
  },
  no: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: SD.muted,
  },
  small: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    lineHeight: 14,
    color: SD.muted,
    textAlign: 'center',
  },
  ctas: {
    flexDirection: 'row-reverse',
    gap: 6,
    marginTop: 12,
  },
  ctaCell: {
    flex: 1,
  },
});
