import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { fmt } from '@/features/seller/ledger';
import { type Membership, PACKAGES, TIER_COLORS } from '@/features/seller/membership/model';
import { type CtaHandlers, PackageCta } from '@/features/seller/membership/PackageCta';
import { SD } from '@/features/seller/ui';
import { fonts } from '@/theme';

type Props = CtaHandlers & { membership: Membership; onWhy: () => void };

/** Mpk "الباقات" view: the why-upgrade teaser and one `.mpk` card per package. */
export function PackageCards({ membership, onWhy, ...cta }: Props) {
  return (
    <>
      <Pressable onPress={onWhy} style={({ pressed }) => [styles.teaser, pressed && styles.pressed]}>
        <View style={styles.teaserIc}>
          <Icon name="sparkle" size={20} color={SD.accent} strokeWidth={2} />
        </View>
        <View style={styles.teaserTx}>
          <Text style={styles.teaserTitle}>ليه ترقي باقتك؟</Text>
          <Text style={styles.teaserText}>إيه الأدوات اللي بتتفتح في كل باقة، وتفيدك في إيه. من غير وعود بأرباح.</Text>
        </View>
        <Icon name="fwd" size={18} color={SD.muted} strokeWidth={2} />
      </Pressable>

      {PACKAGES.map((p) => {
        const [c1, c2] = TIER_COLORS[p.tier];
        return (
          <View key={p.id} style={[styles.mpk, { borderColor: `${c1}8C` }]}>
            {p.tier === 2 ? (
              <View style={[styles.rib, { backgroundImage: `linear-gradient(90deg, ${c1}, ${c2})` }]}>
                <Text style={styles.ribText}>الأكثر اختياراً</Text>
              </View>
            ) : null}
            <View style={styles.h}>
              <View style={styles.tn}>
                <Icon name="crown" size={18} color={c1} strokeWidth={2} />
                <Text style={styles.tnText}>{p.name}</Text>
              </View>
              {p.price > 0 ? (
                <View>
                  <Text style={styles.pr}>
                    <Text style={styles.prBig}>{fmt(p.price)}</Text> EGP
                  </Text>
                  <Text style={styles.prSmall}>/ 3 شهور</Text>
                </View>
              ) : (
                <Text style={styles.pr}>
                  <Text style={styles.prBig}>مجانية</Text>
                </Text>
              )}
            </View>
            <Text style={styles.per}>
              {p.price > 0 ? (
                <>
                  ≈ <Text style={styles.num}>{fmt(Math.round(p.price / 3))}</Text> EGP في الشهر
                </>
              ) : (
                'من غير مدة ولا دفع'
              )}
            </Text>
            <View style={styles.ul}>
              {p.features.map((f) => (
                <View key={f} style={styles.li}>
                  <Icon name="check" size={15} color="#62E39F" strokeWidth={2.4} />
                  <Text style={styles.liText}>{f}</Text>
                </View>
              ))}
            </View>
            <PackageCta pkg={p} membership={membership} {...cta} />
          </View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  teaser: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#3B2E86',
    backgroundImage: 'linear-gradient(135deg, #24165A, #151A45)',
  },
  pressed: {
    opacity: 0.85,
  },
  teaserIc: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(192,155,255,0.16)',
  },
  teaserTx: {
    flex: 1,
  },
  teaserTitle: {
    fontFamily: fonts.extrabold,
    fontSize: 15,
    lineHeight: 22,
    color: SD.ink,
    textAlign: 'right',
  },
  teaserText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: SD.muted,
    textAlign: 'right',
  },
  mpk: {
    marginTop: 16,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1.5,
    backgroundColor: SD.surface,
  },
  rib: {
    position: 'absolute',
    top: -10,
    left: 14,
    paddingVertical: 2,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  ribText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 18,
    color: '#FFFFFF',
  },
  h: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  tnText: {
    fontFamily: fonts.latinBold,
    fontSize: 20,
    lineHeight: 26,
    color: SD.ink,
  },
  pr: {
    fontFamily: fonts.latinSemibold,
    fontSize: 12,
    lineHeight: 28,
    color: SD.muted,
    textAlign: 'left',
  },
  prBig: {
    fontFamily: fonts.latinBold,
    fontSize: 24,
    color: SD.ink,
  },
  prSmall: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    color: SD.muted,
    textAlign: 'left',
  },
  per: {
    marginTop: 2,
    fontFamily: fonts.medium,
    fontSize: 12.5,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  ul: {
    gap: 6,
    marginTop: 10,
    marginBottom: 14,
  },
  li: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 6,
  },
  liText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
    textAlign: 'right',
  },
});
