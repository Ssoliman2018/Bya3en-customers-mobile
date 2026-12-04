import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { colors, fonts, formatNumber } from '@/theme';

import type { ProductSpec } from './api';
import { GhostButton } from './StoreInfo';
import { Stars } from './Summary';
import { shadowCard, status } from './tokens';

export type DetailTab = 'specs' | 'desc' | 'reviews';

const TABS: { key: DetailTab; label: string }[] = [
  { key: 'specs', label: 'المواصفات' },
  { key: 'desc', label: 'الوصف' },
  { key: 'reviews', label: 'التقييمات' },
];

const DIST = [72, 18, 6, 2, 2];

/** Demo reviews from the prototype until a reviews table exists. */
const REVIEWS = [
  {
    name: 'منى عادل',
    initial: 'م',
    bg: '#7A00FF',
    stars: 5,
    when: 'منذ 3 أيام',
    text: 'وصل تاني يوم والتغليف ممتاز. المنتج زي الصور بالظبط ويستاهل كل جنيه.',
  },
  {
    name: 'كريم السيد',
    initial: 'ك',
    bg: '#B35A00',
    stars: 5,
    when: 'منذ أسبوع',
    text: 'اشتريته بعد ما صاحبي بعتلي اللينك. السعر أحسن من المحلات والدفع عند الاستلام ريّحني.',
  },
  {
    name: 'هبة محمود',
    initial: 'ه',
    bg: '#0A6B37',
    stars: 4,
    when: 'منذ أسبوعين',
    text: 'حلو جداً بس كنت أتمنى يبقى فيه لون تاني. التاجر ردّ عليّا بسرعة.',
  },
];

type Props = {
  tab: DetailTab;
  onTab: (tab: DetailTab) => void;
  specs: ProductSpec[];
  brand: string | null;
  colorName: string | null;
  productCode: string;
  nameAr: string;
  storeName: string;
  descriptionAr: string | null;
  highlights: string[];
  rating: number | null;
  reviewsCount: number;
};

export function DetailTabs(props: Props) {
  const { tab, onTab } = props;
  return (
    <View>
      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map((t) => {
          const on = t.key === tab;
          return (
            <Pressable
              key={t.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => onTab(t.key)}
              style={styles.tab}>
              <Text style={[styles.tabText, on && styles.tabTextOn]}>{t.label}</Text>
              {on ? <View style={styles.tabBar} /> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.pane}>
        {tab === 'specs' ? <Specs {...props} /> : tab === 'desc' ? <Description {...props} /> : <Reviews {...props} />}
      </View>
    </View>
  );
}

function Specs({ specs, brand, colorName, productCode }: Props) {
  const rows: ProductSpec[] = [
    ...specs,
    ...(brand ? [{ label: 'الماركة', value: brand }] : []),
    ...(colorName ? [{ label: 'اللون', value: colorName }] : []),
    { label: 'رقم المنتج', value: productCode },
  ];
  return (
    <View>
      {rows.map((r, i) => (
        <View key={r.label + i} style={[styles.specRow, i % 2 === 0 && styles.specRowAlt]}>
          <Text style={styles.specLabel}>{r.label}</Text>
          <Text style={styles.specValue}>{r.value}</Text>
        </View>
      ))}
    </View>
  );
}

function Description({ nameAr, storeName, descriptionAr, highlights }: Props) {
  return (
    <View>
      <Text style={styles.p}>
        {descriptionAr ??
          `${nameAr}: اختيار مضمون من ${storeName} على بياعين، بسعر أحسن من السوق، وبيوصلك لحد البيت في كل محافظات مصر.`}
      </Text>
      {highlights.map((h) => (
        <View key={h} style={styles.li}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.liText}>{h}</Text>
        </View>
      ))}
    </View>
  );
}

function Reviews({ rating, reviewsCount }: Props) {
  return (
    <View>
      <View style={styles.rvSum}>
        <View style={styles.big}>
          <Text style={styles.bigNum}>{rating ? rating.toFixed(1) : '—'}</Text>
          <Stars rating={rating ?? 0} size={13} />
          <Text style={styles.bigCount}>
            <Text style={styles.latin}>{formatNumber(reviewsCount)}</Text> تقييم
          </Text>
        </View>
        <View style={styles.bars}>
          {DIST.map((v, i) => (
            <View key={i} style={styles.barRow}>
              <Text style={styles.barLabel}>{5 - i}</Text>
              <View style={styles.bar}>
                <View style={[styles.barFill, { width: `${v}%` }]} />
              </View>
              <Text style={styles.barLabel}>{v}%</Text>
            </View>
          ))}
        </View>
      </View>

      {REVIEWS.map((r) => (
        <View key={r.name} style={styles.rv}>
          <View style={styles.who}>
            <View style={[styles.av, { backgroundColor: r.bg }]}>
              <Text style={styles.avText}>{r.initial}</Text>
            </View>
            <View>
              <Text style={styles.whoName}>{r.name}</Text>
              <Text style={styles.whoWhen}>{r.when}</Text>
            </View>
          </View>
          <View style={styles.rvStars}>
            <Stars rating={r.stars} size={13} />
          </View>
          <Text style={styles.rvText}>{r.text}</Text>
          <View style={styles.vb}>
            <Icon name="check" size={12} color={status.okFg} strokeWidth={2.4} />
            <Text style={styles.vbText}>شراء مؤكد</Text>
          </View>
        </View>
      ))}

      <View style={styles.more}>
        <GhostButton label="شوف كل التقييمات" onPress={() => Alert.alert('قريباً', 'صفحة كل التقييمات جاية قريب.')} />
      </View>
    </View>
  );
}

const rtl = { textAlign: 'right', writingDirection: 'rtl' } as const;

const styles = StyleSheet.create({
  latin: { fontFamily: fonts.latinMedium },
  tabs: {
    flexDirection: 'row-reverse',
    marginTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  tabText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.inkMuted,
  },
  tabTextOn: { fontFamily: fonts.bold, color: colors.ink },
  tabBar: {
    position: 'absolute',
    bottom: -1,
    left: '20%',
    right: '20%',
    height: 3,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: colors.violet,
  },
  pane: { paddingTop: 14 },
  specRow: {
    flexDirection: 'row-reverse',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  specRowAlt: { backgroundColor: colors.surface200 },
  specLabel: {
    width: '40%',
    paddingVertical: 9,
    paddingHorizontal: 10,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: colors.inkMuted,
    ...rtl,
  },
  specValue: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
    ...rtl,
  },
  p: {
    marginBottom: 10,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 24,
    color: colors.ink,
    ...rtl,
  },
  li: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginBottom: 6,
    paddingRight: 4,
  },
  bullet: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 24,
    color: colors.ink,
  },
  liText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 24,
    color: colors.ink,
    ...rtl,
  },
  rvSum: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 16,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.surface200,
    boxShadow: shadowCard,
  },
  big: { alignItems: 'center', gap: 2 },
  bigNum: {
    fontFamily: fonts.latinBold,
    fontSize: 34,
    lineHeight: 40,
    color: colors.ink,
  },
  bigCount: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkMuted,
  },
  bars: { flex: 1, gap: 4 },
  barRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  barLabel: {
    minWidth: 26,
    fontFamily: fonts.latinMedium,
    fontSize: 11,
    lineHeight: 14,
    color: colors.inkMuted,
    textAlign: 'center',
  },
  bar: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.surface300,
  },
  barFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    borderRadius: 999,
    backgroundColor: colors.orange,
  },
  rv: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  who: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  av: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 18,
    color: '#FFFFFF',
  },
  whoName: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
    ...rtl,
  },
  whoWhen: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkMuted,
    ...rtl,
  },
  rvStars: { marginTop: 6, marginBottom: 2, alignItems: 'flex-end' },
  rvText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 22,
    color: colors.ink,
    ...rtl,
  },
  vb: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  vbText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 16,
    color: status.okFg,
  },
  more: { flexDirection: 'row', marginTop: 12 },
});
