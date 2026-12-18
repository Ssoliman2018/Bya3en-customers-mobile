import { Image } from 'expo-image';
import { type ReactNode, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { Icon, type IconName } from '@/components/ui/Icon';
import {
  type ChartPoint,
  type Ledger,
  WEEKDAYS,
  dshort,
  earningsSeries,
  fmt,
  ledgerTotals,
  pctChange,
} from '@/features/seller/ledger';
import { SD } from '@/features/seller/ui';
import type { ProductCardData } from '@/types/product';
import { colors, fonts } from '@/theme';

type Totals = ReturnType<typeof ledgerTotals>;
type Range = 7 | 30 | 90;
const RANGES: [Range, string][] = [
  [7, '7 أيام'],
  [30, '30 يوم'],
  [90, '90 يوم'],
];

export function Kpi({
  icon,
  fg,
  bg,
  label,
  value,
  detail,
}: {
  icon: IconName;
  fg: string;
  bg: string;
  label: string;
  value: string;
  detail?: ReactNode;
}) {
  return (
    <View style={styles.kpi}>
      <View style={styles.kpiK}>
        <View style={[styles.kpiI, { backgroundColor: bg }]}>
          <Icon name={icon} size={15} color={fg} strokeWidth={2} />
        </View>
        <Text style={styles.kpiLabel}>{label}</Text>
      </View>
      <Text style={styles.kpiV}>{value}</Text>
      {detail ? <Text style={styles.kpiD}>{detail}</Text> : null}
    </View>
  );
}

function Delta({ a, b }: { a: number; b: number }) {
  const v = pctChange(a, b);
  return (
    <Text style={{ fontFamily: fonts.latinBold, color: v >= 0 ? '#62E39F' : '#FF8F86' }}>
      {v >= 0 ? '▲' : '▼'} {Math.abs(v)}%
    </Text>
  );
}

const W = 320;
const H = 130;
const PL = 30;
const PB = 18;
const TOP = 8;

/** Prototype `barChart()`: newest bar on the left, y-axis labels on the right. */
export function BarChart({
  data,
  selected,
  onSelect,
  color = colors.orange,
}: {
  data: ChartPoint[];
  color?: string;
  selected: number | null;
  onSelect: (i: number | null) => void;
}) {
  const [width, setWidth] = useState(0);
  const max = Math.max(...data.map((d) => d.v), 1);
  const magnitude = Math.pow(10, Math.floor(Math.log10(max)));
  const nice = [1, 2, 2.5, 5, 10].map((x) => x * magnitude).find((x) => x * 3 >= max) ?? max;
  const ymax = nice * 3;
  const bw = (W - PL) / data.length;
  const gap = Math.max(1, Math.min(3, bw * 0.2));
  const every = data.length > 14 ? Math.ceil(data.length / 6) : data.length > 8 ? 2 : 1;

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: width ? (width * H) / W : 130 }}>
      {width ? (
        <Svg width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`}>
          {[0, 1, 2, 3].map((k) => {
            const y = TOP + (H - PB - TOP) * (1 - k / 3);
            return (
              <G key={k}>
                <Line
                  x1={0}
                  x2={W - PL + 2}
                  y1={y}
                  y2={y}
                  stroke={SD.border}
                  strokeWidth={1}
                  strokeDasharray={k ? '2 3' : undefined}
                />
                <SvgText
                  x={W - 2}
                  y={y + 3}
                  textAnchor="end"
                  fontFamily={fonts.latinMedium}
                  fontSize={9}
                  fill={SD.muted}>
                  {fmt(nice * k)}
                </SvgText>
              </G>
            );
          })}
          {data.map((d, i) => {
            const x = W - PL - (i + 1) * bw + gap / 2;
            const h = Math.max(d.v ? 2 : 0, ((H - PB - TOP) * d.v) / ymax);
            const y = H - PB - h;
            const w = bw - gap;
            const dimmed = selected != null && selected !== i;
            return (
              <G key={i}>
                <Path
                  d={`M${x} ${H - PB}V${y + Math.min(2, h)}q0 -2 2 -2h${Math.max(0, w - 4)}q2 0 2 2V${H - PB}z`}
                  fill={color}
                  opacity={dimmed ? 0.45 : 1}
                />
                {i % every === 0 || i === data.length - 1 ? (
                  <SvgText
                    x={x + w / 2}
                    y={H - 4}
                    textAnchor="middle"
                    fontFamily={fonts.latinMedium}
                    fontSize={9}
                    fill={SD.muted}>
                    {`${d.d0.getDate()}/${d.d0.getMonth() + 1}`}
                  </SvgText>
                ) : null}
                <Rect
                  x={x - gap / 2}
                  y={TOP}
                  width={bw}
                  height={H - TOP}
                  fill="transparent"
                  onPress={() => onSelect(selected === i ? null : i)}
                />
              </G>
            );
          })}
        </Svg>
      ) : null}
    </View>
  );
}

export function period(d: ChartPoint) {
  return d.weekly ? `أسبوع ${dshort(d.d0)} – ${dshort(d.d1)}` : `${WEEKDAYS[d.d0.getDay()]} ${dshort(d.d0)}`;
}

function EarningsChart({ ledger }: { ledger: Ledger }) {
  const [range, setRange] = useState<Range>(30);
  const [table, setTable] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const data = useMemo(() => earningsSeries(ledger, range), [ledger, range]);
  const sel = selected != null ? data[selected] : null;
  const sum = data.reduce((a, d) => a + d.v, 0);

  return (
    <View style={styles.sub3}>
      <Text style={styles.h4}>أرباحك</Text>
      <View style={styles.ranges}>
        {RANGES.map(([r, label]) => (
          <Pressable
            key={r}
            onPress={() => {
              setRange(r);
              setSelected(null);
            }}
            style={[styles.range, range === r && styles.rangeOn]}>
            <Text style={[styles.rangeText, range === r && styles.rangeTextOn]}>{label}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => setTable((t) => !t)} style={styles.tbl} accessibilityState={{ selected: table }}>
          <Icon name={table ? 'chart' : 'table'} size={14} color={SD.accent} strokeWidth={2} />
          <Text style={styles.tblText}>{table ? 'رسم' : 'جدول'}</Text>
        </Pressable>
      </View>

      <View style={styles.readout}>
        <View style={styles.readVal}>
          <Text style={styles.readNum}>{fmt(sel ? sel.v : sum)}</Text>
          <Text style={styles.readUnit}>EGP</Text>
        </View>
        <Text style={styles.readLab}>
          {sel ? `أرباح\n${period(sel)}` : `إجمالي آخر ${range} يوم\nاضغط على أي عمود للتفاصيل`}
        </Text>
      </View>

      {table ? (
        <View>
          <View style={styles.trow}>
            <Text style={styles.th}>الفترة</Text>
            <Text style={[styles.th, styles.tn]}>الأرباح (EGP)</Text>
          </View>
          {data
            .slice()
            .reverse()
            .map((d) => (
              <View key={d.d0.getTime()} style={styles.trow}>
                <Text style={styles.td}>{d.weekly ? `أسبوع ${dshort(d.d0)}` : dshort(d.d0)}</Text>
                <Text style={[styles.td, styles.tn]}>{fmt(d.v)}</Text>
              </View>
            ))}
        </View>
      ) : (
        <BarChart data={data} selected={selected} onSelect={setSelected} />
      )}
    </View>
  );
}

function Funnel({ t }: { t: Totals }) {
  const steps: [string, number][] = [
    ['ضغطات', t.clicks30],
    ['طلبات', t.o30],
    ['اتسلّمت', t.delivered30],
  ];
  return (
    <View style={styles.sub3}>
      <Text style={styles.h4}>من الضغطة للعمولة · آخر 30 يوم</Text>
      <View style={styles.funnel}>
        {steps.map(([label, v], i) => (
          <View key={label}>
            <View style={styles.fn}>
              <Text style={styles.fnLabel}>{label}</Text>
              <View style={styles.trk}>
                <View
                  style={[
                    styles.trkFill,
                    { width: `${Math.max(3, (v / Math.max(steps[0][1], 1)) * 100)}%`, opacity: 1 - i * 0.2 },
                  ]}
                />
              </View>
              <Text style={styles.fnValue}>{fmt(v)}</Text>
            </View>
            {i ? (
              <Text style={styles.fnPc}>
                <Text style={{ fontFamily: fonts.latinMedium }}>
                  {((v / Math.max(steps[i - 1][1], 1)) * 100).toFixed(1)}%
                </Text>{' '}
                من {steps[i - 1][0]}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}

function TopProducts({ rows, onOpen }: { rows: Totals['topProducts']; onOpen: (p: ProductCardData) => void }) {
  const max = rows[0]?.amount || 1;
  return (
    <View style={styles.sub3}>
      <Text style={styles.h4}>أكتر منتجات كسّبتك · آخر 30 يوم</Text>
      {rows.map(({ product, amount }, i) => (
        <Pressable
          key={product.id}
          onPress={() => onOpen(product)}
          style={[styles.row3, i === rows.length - 1 && styles.row3Last]}
          accessibilityRole="button">
          <Image source={product.imageUrl} style={styles.row3Im} contentFit="cover" />
          <View style={styles.row3Tx}>
            <Text style={styles.row3Nm} numberOfLines={1}>
              {product.nameAr}
            </Text>
            <Text style={styles.row3Mt}>
              عمولة <Text style={{ fontFamily: fonts.latinMedium }}>{product.commissionRate}%</Text> · اضغط لتوليد لينك
            </Text>
            <View style={styles.minibar}>
              <View style={[styles.minibarFill, { width: `${(amount / max) * 100}%` }]} />
            </View>
          </View>
          <Text style={styles.row3Amt}>{fmt(amount)} EGP</Text>
        </Pressable>
      ))}
    </View>
  );
}

type Props = {
  ledger: Ledger;
  totals: Totals;
  onOpenProduct: (p: ProductCardData) => void;
  onFullAnalytics: () => void;
};

export function AnalyticsBody({ ledger, totals, onOpenProduct, onFullAnalytics }: Props) {
  return (
    <View>
      <View style={styles.kpis}>
        <Kpi
          icon="tap"
          fg={colors.cyan}
          bg="rgba(0,212,255,0.14)"
          label="ضغطات اللينكات"
          value={fmt(totals.clicks30)}
          detail={
            <>
              <Delta a={totals.clicks30} b={totals.clicksPrev} /> عن الشهر اللي فات
            </>
          }
        />
        <Kpi
          icon="target"
          fg="#62E39F"
          bg="#0E3222"
          label="معدل التحويل"
          value={`${totals.conv.toFixed(1)}%`}
          detail={
            <>
              <Text style={{ fontFamily: fonts.latinMedium }}>{totals.o30}</Text> طلب من آخر 30 يوم
            </>
          }
        />
      </View>
      <EarningsChart ledger={ledger} />
      <Funnel t={totals} />
      <TopProducts rows={totals.topProducts} onOpen={onOpenProduct} />
      <Pressable onPress={onFullAnalytics} style={({ pressed }) => [styles.full, pressed && { opacity: 0.85 }]}>
        <Icon name="trend" size={18} color={SD.ink} strokeWidth={2} />
        <Text style={styles.fullText}>التحليلات الكاملة والطلبات</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  kpis: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginBottom: 10,
  },
  kpi: {
    flex: 1,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  kpiK: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  kpiI: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiLabel: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  kpiV: {
    marginTop: 8,
    fontFamily: fonts.latinBold,
    fontSize: 20,
    lineHeight: 26,
    color: SD.ink,
    textAlign: 'right',
  },
  kpiD: {
    marginTop: 2,
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 16,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sub3: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: SD.border,
  },
  h4: {
    marginBottom: 8,
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: SD.ink,
    textAlign: 'right',
  },
  ranges: {
    flexDirection: 'row-reverse',
    gap: 6,
    marginBottom: 10,
  },
  range: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: SD.border,
    justifyContent: 'center',
  },
  rangeOn: {
    backgroundColor: SD.ink,
    borderColor: SD.ink,
  },
  rangeText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: SD.muted,
  },
  rangeTextOn: {
    color: SD.bg,
  },
  tbl: {
    marginRight: 'auto',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    height: 30,
  },
  tblText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: SD.accent,
  },
  readout: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
    minHeight: 40,
    marginBottom: 6,
  },
  readVal: {
    flexDirection: 'row-reverse',
    alignItems: 'baseline',
    gap: 4,
  },
  readNum: {
    fontFamily: fonts.latinBold,
    fontSize: 24,
    lineHeight: 30,
    color: SD.ink,
  },
  readUnit: {
    fontFamily: fonts.latinSemibold,
    fontSize: 12,
    color: SD.muted,
  },
  readLab: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'left',
    writingDirection: 'rtl',
  },
  trow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  th: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
  },
  td: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.ink,
  },
  tn: {
    fontFamily: fonts.latinMedium,
    textAlign: 'left',
  },
  funnel: {
    gap: 8,
  },
  fn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  fnLabel: {
    width: 86,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  trk: {
    flex: 1,
    height: 22,
    borderRadius: 6,
    backgroundColor: SD.surface3,
    overflow: 'hidden',
    flexDirection: 'row-reverse',
  },
  trkFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: colors.cyan,
  },
  fnValue: {
    width: 64,
    fontFamily: fonts.latinBold,
    fontSize: 13,
    lineHeight: 18,
    color: SD.ink,
    textAlign: 'left',
  },
  fnPc: {
    marginRight: 94,
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  row3: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  row3Last: {
    borderBottomWidth: 0,
  },
  row3Im: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  row3Tx: {
    flex: 1,
    minWidth: 0,
  },
  row3Nm: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
    textAlign: 'right',
  },
  row3Mt: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  minibar: {
    height: 4,
    marginTop: 6,
    borderRadius: 4,
    backgroundColor: SD.surface3,
    overflow: 'hidden',
    flexDirection: 'row-reverse',
  },
  minibarFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.orange,
  },
  row3Amt: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 18,
    color: SD.earn,
  },
  full: {
    marginTop: 6,
    minHeight: 40,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: SD.borderStrong,
  },
  fullText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: SD.ink,
  },
});
