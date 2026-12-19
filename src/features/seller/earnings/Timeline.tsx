import Animated, { FadeIn } from 'react-native-reanimated';
import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { type Commission, addDays, fmt } from '@/features/seller/ledger';
import { SD } from '@/features/seller/ui';
import { fonts } from '@/theme';

type Step = { label: string; date: Date; state: 'done' | 'todo' | 'x' };

/** Prototype `timeline()`: ordered → delivered → withdrawable → paid (or cancelled). */
function steps(c: Commission, today: Date): Step[] {
  const fut = (d: Date) => d > today;
  const out: Step[] = [{ label: 'اتطلب من لينكك', date: c.placed, state: 'done' }];
  if (c.status === 'cancelled') {
    out.push({
      label: c.reason ?? 'الطلب اتلغى',
      date: addDays(c.placed, c.reason?.includes('اترجع') ? 6 : 1),
      state: 'x',
    });
    return out;
  }
  out.push({
    label: fut(c.delivered) ? 'متوقع يتسلّم' : 'اتسلّم للعميل',
    date: c.delivered,
    state: fut(c.delivered) ? 'todo' : 'done',
  });
  out.push({
    label: c.hold ? 'عليه نزاع · متوقفة لحد ما الإدارة تراجع' : fut(c.availOn) ? 'تبقى متاحة للسحب' : 'بقت متاحة للسحب',
    date: c.availOn,
    state: !fut(c.availOn) && !c.hold ? 'done' : 'todo',
  });
  if (c.status === 'withdrawn')
    out.push({ label: 'اتسحبت لمحفظتك', date: c.paidOn ?? addDays(c.availOn, 5), state: 'done' });
  return out;
}

export function Timeline({ c, today }: { c: Commission; today: Date }) {
  const list = steps(c, today);
  return (
    <Animated.View entering={FadeIn.duration(180)} style={styles.tl}>
      {list.map((s, i) => (
        <View key={s.label} style={[styles.s, i === list.length - 1 && styles.sLast]}>
          {i < list.length - 1 ? <View style={styles.line} /> : null}
          <View style={[styles.dot, s.state === 'done' && styles.dotDone, s.state === 'x' && styles.dotX]}>
            {s.state !== 'todo' ? (
              <Icon name={s.state === 'x' ? 'x' : 'check'} size={11} color={SD.bg} strokeWidth={3} />
            ) : null}
          </View>
          <Text style={styles.label}>{s.label}</Text>
          <Text style={styles.date}>
            {s.date.getDate()}/{s.date.getMonth() + 1}
          </Text>
        </View>
      ))}
      <View style={styles.meta}>
        <Text style={styles.metaText}>
          قيمة الطلب <Text style={styles.num}>{fmt(c.price)} EGP</Text> × <Text style={styles.num}>{c.rate}%</Text>
        </Text>
        <Text style={styles.metaText}>
          {c.channel} · عميل من {c.city}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tl: {
    marginHorizontal: 10,
    marginBottom: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: SD.surface3,
  },
  s: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 8,
    paddingBottom: 10,
  },
  sLast: {
    paddingBottom: 0,
  },
  line: {
    position: 'absolute',
    right: 8,
    top: 16,
    bottom: 0,
    width: 2,
    backgroundColor: SD.border,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: SD.borderStrong,
    backgroundColor: SD.surface,
  },
  dotDone: {
    borderColor: '#62E39F',
    backgroundColor: '#62E39F',
  },
  dotX: {
    borderColor: '#FF8F86',
    backgroundColor: '#FF8F86',
  },
  label: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.ink,
    textAlign: 'right',
  },
  date: {
    fontFamily: fonts.latinMedium,
    fontSize: 11,
    lineHeight: 18,
    color: SD.muted,
  },
  meta: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: SD.border,
  },
  metaText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 18,
    color: SD.muted,
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
});
