import { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { colors, fonts, formatNumber } from '@/theme';

import type { ProductStore } from './api';
import { FREE_SHIPPING_MIN, SHIPPING_FEE, Stat } from './Summary';
import { shadowCard } from './tokens';

type StoreCardProps = {
  store: ProductStore;
  rating: number | null;
  itemsCount: number | null;
  onVisit: () => void;
  onAsk: () => void;
};

/** `.mstore` — seller card. Positive-rating % and reply time are demo values until reviews exist. */
export function StoreCard({ store, rating, itemsCount, onVisit, onAsk }: StoreCardProps) {
  const positive = rating ? Math.min(99, Math.round(60 + rating * 7.8)) : null;
  return (
    <View style={styles.mstore}>
      <View style={styles.top}>
        <View style={[styles.logo, { backgroundColor: store.logoBg }]}>
          <Text style={styles.logoText}>{store.logo}</Text>
        </View>
        <View style={styles.topBody}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {store.name}
            </Text>
            <Icon name="verified" size={16} color={colors.violet} />
            <Text style={styles.pt}>PROTOTYPE</Text>
          </View>
          <Text style={styles.sub} numberOfLines={1}>
            {store.official ? 'المتجر الرسمي' : 'تاجر موثّق'} · {store.city} · بيرد خلال ساعة
          </Text>
        </View>
      </View>
      <View style={styles.stats}>
        <Stat label="تقييم التاجر" value={rating ? rating.toFixed(1) : '—'} />
        <Stat label="تقييمات إيجابية" value={positive ? `${positive}%` : '—'} />
        <Stat label="منتجات" value={itemsCount != null ? formatNumber(itemsCount) : '—'} />
      </View>
      <View style={styles.actions}>
        <GhostButton icon="store" label="زور المتجر" onPress={onVisit} />
        <GhostButton label="اسأل التاجر" onPress={onAsk} />
      </View>
    </View>
  );
}

export function GhostButton({ icon, label, onPress }: { icon?: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.ghost, pressed && styles.pressed]}>
      {icon ? <Icon name={icon} size={18} color={colors.accentText} /> : null}
      <Text style={styles.ghostText}>{label}</Text>
    </Pressable>
  );
}

type Section = {
  key: string;
  icon: IconName;
  title: string;
  body: React.ReactNode;
};

export function InfoAccordion({
  fast,
  freeShipping,
  city,
  warranty,
}: {
  fast: boolean;
  freeShipping: boolean;
  city: string;
  warranty: string | null;
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({ ship: true });

  const sections: Section[] = [
    {
      key: 'ship',
      icon: 'truck',
      title: 'الشحن والتوصيل',
      body: (
        <>
          <Row label="القاهرة والجيزة" value={fast ? 'يوم واحد' : '2–3 أيام'} />
          <Row label="باقي المحافظات" value="3–5 أيام" />
          <Row label="مصاريف الشحن" value={freeShipping ? 'مجاناً' : `${SHIPPING_FEE} EGP`} />
          <Row label="الشحن من" value={city} last />
          <Text style={[styles.inText, styles.inNote]}>
            توصيل مجاني لأي طلب فوق <Text style={styles.latin}>{FREE_SHIPPING_MIN} EGP</Text>. الدفع عند الاستلام أو
            بالكارت أو المحفظة.
          </Text>
        </>
      ),
    },
    {
      key: 'ret',
      icon: 'ret',
      title: 'سياسة الاسترجاع',
      body: (
        <Text style={styles.inText}>
          تقدر ترجّع المنتج خلال <Text style={styles.inStrong}>14 يوم</Text> من الاستلام لو في حالته الأصلية ومعاه العلبة
          والإكسسوارات. لو فيه عيب صناعة، الشحن علينا. الفلوس بترجع خلال <Text style={styles.latin}>5–7</Text> أيام عمل
          على نفس طريقة الدفع.
        </Text>
      ),
    },
    {
      key: 'war',
      icon: 'shield',
      title: 'الضمان',
      body: (
        <Text style={styles.inText}>
          {warranty ?? 'ضمان بياعين 14 يوم ضد عيوب الصناعة'}. احتفظ بالفاتورة اللي بتوصلك مع الطلب.
        </Text>
      ),
    },
  ];

  const toggle = (key: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((o) => ({ ...o, [key]: !o[key] }));
  };

  return (
    <View style={styles.acc}>
      {sections.map((s, i) => (
        <View key={s.key} style={i < sections.length - 1 && styles.accDivider}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: !!open[s.key] }}
            onPress={() => toggle(s.key)}
            style={styles.summary}>
            <Icon name={s.icon} size={20} color={colors.accentText} />
            <Text style={styles.summaryText}>{s.title}</Text>
            <View style={open[s.key] && styles.chevOpen}>
              <Icon name="down" size={20} color={colors.inkMuted} />
            </View>
          </Pressable>
          {open[s.key] ? <View style={styles.in}>{s.body}</View> : null}
        </View>
      ))}
    </View>
  );
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      <Text style={styles.inText}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const rtl = { textAlign: 'right', writingDirection: 'rtl' } as const;

const styles = StyleSheet.create({
  latin: { fontFamily: fonts.latinMedium },
  mstore: {
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface200,
    boxShadow: shadowCard,
  },
  top: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    lineHeight: 26,
    color: '#FFFFFF',
  },
  topBody: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4 },
  name: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  pt: {
    marginRight: 6,
    paddingHorizontal: 8,
    paddingVertical: 1,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.orangeSoft,
    color: colors.earnText,
    fontFamily: fonts.latinBold,
    fontSize: 9,
    lineHeight: 14,
    letterSpacing: 0.5,
  },
  sub: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkMuted,
    ...rtl,
  },
  stats: { flexDirection: 'row-reverse', gap: 6, marginVertical: 12 },
  actions: { flexDirection: 'row-reverse', gap: 8 },
  ghost: {
    flex: 1,
    minHeight: 36,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface200,
  },
  ghostText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.accentText,
  },
  pressed: { opacity: 0.8 },
  acc: {
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.surface200,
    boxShadow: shadowCard,
  },
  accDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  summary: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    padding: 14,
  },
  summaryText: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    ...rtl,
  },
  chevOpen: { transform: [{ rotate: '180deg' }] },
  in: { paddingHorizontal: 14, paddingBottom: 14 },
  inText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 22,
    color: colors.inkMuted,
    ...rtl,
  },
  inNote: { marginTop: 8 },
  inStrong: { fontFamily: fonts.bold, color: colors.ink },
  row: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingVertical: 6,
    gap: 12,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    borderStyle: 'dashed',
  },
  rowValue: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'left',
  },
});
