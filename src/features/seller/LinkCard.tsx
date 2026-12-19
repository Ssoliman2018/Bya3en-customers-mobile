import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DashedBox } from '@/components/ui/DashedBox';
import { Icon } from '@/components/ui/Icon';
import { type LinkSummary, dshort, fmt } from '@/features/seller/ledger';
import { linkDisplay } from '@/features/seller/links';
import { SD } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

type Props = {
  link: LinkSummary;
  /** Inside a `.card3` the card sits on surface-300 (prototype `.card3 .lcard3`). */
  nested?: boolean;
  onCopy: (l: LinkSummary) => void;
  onShare: (l: LinkSummary) => void;
  onNew: (l: LinkSummary) => void;
};

/** Prototype `linkCard()` / `.lcard3`. */
export const LinkCard = memo(function LinkCard({ link: l, nested, onCopy, onShare, onNew }: Props) {
  const statBg = nested ? SD.surface : SD.bg;
  return (
    <View style={[styles.card, nested ? styles.nested : styles.standalone]}>
      <View style={styles.top}>
        <Image source={l.imageUrl} style={styles.im} contentFit="cover" />
        <View style={styles.tx}>
          <Text style={styles.nm} numberOfLines={1}>
            {l.productName}
          </Text>
          <View style={styles.mtRow}>
            <Text style={styles.mt}>
              {dshort(l.created)} · {l.camp}
              {l.active ? '' : ' · متوقف'}
            </Text>
            {l.isNew ? (
              <View style={styles.newTag}>
                <Text style={styles.newText}>جديد</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <DashedBox color="rgba(255,138,0,0.6)" radius={10} style={styles.code}>
        <Text style={styles.codeText}>{linkDisplay(l.code)}</Text>
        <Text style={styles.codeId}>ID {l.code}</Text>
      </DashedBox>

      <View style={styles.stats}>
        {[
          ['ضغطات', fmt(l.clicks), SD.ink],
          ['طلبات', String(l.orders), SD.ink],
          ['أرباح متوقعة', fmt(l.est), '#FFC266'],
          ['أرباح مؤكدة', fmt(l.conf), '#62E39F'],
        ].map(([label, value, color]) => (
          <View key={label} style={[styles.stat, { backgroundColor: statBg }]}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={[styles.statValue, { color }]}>{value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.acts}>
        <Pressable
          onPress={() => onCopy(l)}
          style={({ pressed }) => [styles.btn, styles.copy, pressed && styles.pressed]}>
          <Icon name="copy" size={16} color={colors.navy} strokeWidth={2} />
          <Text style={[styles.btnText, { color: colors.navy }]}>انسخ</Text>
        </Pressable>
        <Pressable
          onPress={() => onShare(l)}
          style={({ pressed }) => [styles.btn, styles.share, pressed && styles.pressed]}>
          <Icon name="share" size={16} color={SD.accent} strokeWidth={2} />
          <Text style={[styles.btnText, { color: SD.accent }]}>شارك</Text>
        </Pressable>
        <Pressable
          onPress={() => onNew(l)}
          accessibilityLabel="لينك جديد لنفس المنتج"
          style={({ pressed }) => [styles.sq, pressed && styles.pressed]}>
          <Icon name="plus" size={18} color={SD.ink} strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
  },
  standalone: {
    backgroundColor: SD.surface,
    borderColor: SD.border,
  },
  nested: {
    backgroundColor: SD.surface3,
    borderColor: 'transparent',
  },
  top: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  im: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  tx: {
    flex: 1,
    minWidth: 0,
  },
  nm: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
    textAlign: 'right',
  },
  mtRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  mt: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: SD.muted,
  },
  newTag: {
    paddingHorizontal: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(98,227,159,0.16)',
  },
  newText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    lineHeight: 16,
    color: '#62E39F',
  },
  code: {
    gap: 2,
    marginVertical: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,138,0,0.06)',
  },
  codeText: {
    fontFamily: fonts.latinSemibold,
    fontSize: 12.5,
    lineHeight: 18,
    color: SD.ink,
    textAlign: 'left',
  },
  codeId: {
    fontFamily: fonts.latinMedium,
    fontSize: 10.5,
    lineHeight: 14,
    color: SD.muted,
    textAlign: 'left',
  },
  stats: {
    flexDirection: 'row-reverse',
    gap: 6,
  },
  stat: {
    flex: 1,
    padding: 6,
    borderRadius: 10,
    alignItems: 'center',
  },
  statLabel: {
    fontFamily: fonts.medium,
    fontSize: 10,
    lineHeight: 14,
    color: SD.muted,
    textAlign: 'center',
  },
  statValue: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 20,
  },
  acts: {
    flexDirection: 'row-reverse',
    gap: 6,
    marginTop: 10,
  },
  btn: {
    flex: 1,
    minHeight: 36,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
  },
  copy: {
    backgroundColor: colors.orange,
  },
  share: {
    backgroundColor: SD.violetSoft,
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
  },
  sq: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: SD.borderStrong,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
});
