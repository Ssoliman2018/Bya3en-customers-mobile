import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { fmt } from '@/features/seller/ledger';
import { type Membership, PACKAGES, type Tier, TIER_COLORS, TIER_NAMES } from '@/features/seller/membership/model';
import { type CtaHandlers, PackageCta } from '@/features/seller/membership/PackageCta';
import { SD } from '@/features/seller/ui';
import { colors, fonts } from '@/theme';

type WhyTier = { who: string; tools: [IconName, string, string][]; help?: string[] };

/** Prototype `WHY` — tools, not income promises. */
const WHY: Record<Tier, WhyTier> = {
  1: {
    who: 'لو لسه بتبدأ، أو بتشارك مع أهلك وصحابك وجروبات قليلة، ومش محتاج تحليل تفصيلي.',
    tools: [
      ['link', 'توليد لينكات', 'لينك فريد باسمك لأي منتج في بياعين.'],
      ['wallet', 'لوحة أرباح أساسية', 'رصيدك المتاح والمعلّق وإجمالي أرباحك في مكان واحد.'],
      ['clock', 'متابعة كل عمولة', 'حالة كل عمولة وتاريخ إتاحتها للسحب.'],
      ['share', 'مشاركة سريعة', 'واتساب وفيسبوك وتيليجرام بضغطة.'],
    ],
  },
  2: {
    who: 'لو بتنشر بانتظام وعايز تعرف إيه اللي شغّال وإيه اللي محتاج تغيّره.',
    tools: [
      ['trend', 'تحليلات متقدمة', 'الضغطات والطلبات ونسبة التحويل، ورسم أرباحك على 7 و30 و90 يوم.'],
      ['pkg', 'تقارير أداء المنتجات', 'ترتيب منتجاتك حسب الطلبات، وإيه المنتجات اللي بتجيب ضغطات من غير طلبات.'],
      ['sparkle', 'أدوات ترويج إضافية', 'كابشن جاهز وصور للمنتج توفّر وقتك.'],
    ],
    help: [
      'تعرف أنهي منتجات تستاهل تركّز عليها',
      'توقف ترويج منتج بيجيب ضغطات من غير طلبات',
      'تعرف أنسب وقت تنشر فيه لجمهورك',
    ],
  },
  3: {
    who: 'لو عندك أكتر من صفحة أو قناة، أو بتشتغل مع فريق، أو بتخطط محتواك في حملات.',
    tools: [
      ['chart', 'تحليلات الحملات والقنوات', 'قارن أداء واتساب وفيسبوك وتيليجرام وتيك توك لكل لينك، وسمّي حملاتك.'],
      ['doc', 'تقارير مفصّلة قابلة للتصدير', 'كشف شهري بالمنتجات والقنوات والعمولات تنزّله CSV أو PDF.'],
      ['crown', 'قوالب تسويق مميزة', 'ستوري 9:16 وبوست مربع وكارت سعر، جاهزين بلينكك.'],
    ],
    help: [
      'كشف حساب شهري لكل قناة ومنتج',
      'تصدير لملفاتك أو للمحاسب أو لفريقك',
      'مقارنة شهر بشهر عشان تخطط حملتك الجاية',
    ],
  },
};

const QUESTIONS: ['ch' | 'prod' | 'exp', string][] = [
  ['ch', 'بشارك على أكتر من قناة أو صفحة'],
  ['prod', 'عايز أعرف أنهي منتج بيجيب طلبات'],
  ['exp', 'محتاج تقارير أصدّرها أو أبعتها لحد'],
];

const SAME: [string, string][] = [
  ['نسبة العمولة', 'بتتحدد حسب المنتج، مش حسب الباقة'],
  ['أسعار المنتجات', 'بتحددها بياعين والتاجر'],
  ['إتاحة العمولة', 'بعد فترة الإرجاع من التسليم'],
  ['أقل سحب', 'واحد لكل الباقات وبنفس الطرق'],
  ['أرباحك المكتسبة', 'محفوظة حتى لو العضوية انتهت'],
];

const FAQ: [string, string][] = [
  ['الترقية بتزود نسبة عمولتي؟', 'لأ. النسبة واحدة في كل الباقات وبتتحدد حسب المنتج.'],
  ['في باقة بتضمن مبيعات أو دخل؟', 'لأ. الباقات بتفتح أدوات وتحليلات بس.'],
  ['لو رقّيت في نص المدة؟', 'بتدفع فرق الأيام الباقية بس، والأدوات بتتفتح على طول.'],
  ['لو عايز أرجع لباقة أقل؟', 'التخفيض بيتطبّق عند التجديد الجاي، ومفيش رسوم.'],
];

function PreviewBar({ label, width, value, color }: { label: string; width: number; value: string; color: string }) {
  return (
    <View style={styles.pvr}>
      <Text style={styles.pvrLabel} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.pvrTrack}>
        <View style={[styles.pvrFill, { width: `${width}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.pvrValue}>{value}</Text>
    </View>
  );
}

function ProPreview({ color }: { color: string }) {
  return (
    <View style={styles.prev}>
      <Text style={styles.prevH}>مثال توضيحي · بيانات تجريبية</Text>
      <View style={styles.fun}>
        {[
          ['1,240', 'ضغطة'],
          ['38', 'طلب'],
          ['3.1%', 'تحويل'],
        ].map(([v, l], i) => (
          <View key={l} style={styles.funRow}>
            {i ? <Icon name="fwd" size={14} color={SD.muted} strokeWidth={2} /> : null}
            <View style={styles.funBox}>
              <Text style={styles.funValue}>{v}</Text>
              <Text style={styles.funLabel}>{l}</Text>
            </View>
          </View>
        ))}
      </View>
      <PreviewBar label="سماعة بلوتوث" width={62} value="14" color={color} />
      <PreviewBar label="قلاية هوائية" width={48} value="11" color={color} />
      <PreviewBar label="عباية كريب" width={9} value="2" color={color} />
      <View style={styles.pvn}>
        <Icon name="alert" size={15} color={SD.earn} strokeWidth={2} />
        <Text style={styles.pvnText}>«عباية كريب» بتجيب ضغطات كتير وطلبات قليلة</Text>
      </View>
    </View>
  );
}

function ElitePreview({ color }: { color: string }) {
  return (
    <View style={styles.prev}>
      <Text style={styles.prevH}>مثال توضيحي · بيانات تجريبية</Text>
      {(
        [
          ['واتساب', 46],
          ['فيسبوك', 31],
          ['تيليجرام', 15],
          ['تيك توك', 8],
        ] as const
      ).map(([n, v]) => (
        <PreviewBar key={n} label={n} width={v} value={`${v}%`} color={color} />
      ))}
      <View style={styles.pvf}>
        <Icon name="doc" size={16} color={color} strokeWidth={2} />
        <Text style={styles.pvfText}>bayya3een-statement-2026-10.csv</Text>
      </View>
    </View>
  );
}

/** Mpk "ليه ترقي؟" view. */
export function WhyUpgrade({ membership, ...cta }: CtaHandlers & { membership: Membership }) {
  const [q, setQ] = useState({ ch: false, prod: false, exp: false });
  const [faq, setFaq] = useState<number | null>(null);
  const rec: Tier = q.exp || q.ch ? 3 : q.prod ? 2 : 1;
  const [r1] = TIER_COLORS[rec];

  return (
    <>
      <View style={[styles.card, styles.head]}>
        <Text style={styles.h3}>ليه ترقي باقتك؟</Text>
        <Text style={styles.headCap}>
          العضوية بتفتح <Text style={styles.bold}>أدوات</Text>. نتيجتك بتعتمد على مجهودك وجمهورك والمنتجات اللي
          بتختارها. مفيش باقة بتضمن دخل أو طلبات أو مبيعات.
        </Text>
      </View>

      {PACKAGES.map((p) => {
        const w = WHY[p.tier];
        const [c1] = TIER_COLORS[p.tier];
        return (
          <View key={p.id} style={[styles.card, { borderTopWidth: 3, borderTopColor: c1 }]}>
            <View style={styles.wyt}>
              <View style={styles.tn}>
                <Icon name="crown" size={20} color={c1} strokeWidth={2} />
                <Text style={[styles.tnText, { color: c1 }]}>{p.name}</Text>
              </View>
              <Text style={styles.pr}>
                <Text style={styles.prBig}>{fmt(p.price)}</Text> EGP / 3 شهور
              </Text>
            </View>
            <Text style={styles.wyl}>
              {p.tier > 1 ? `كل أدوات ${TIER_NAMES[(p.tier - 1) as Tier]}، وزيادة:` : 'الأساسيات:'}
            </Text>
            <View style={styles.tools}>
              {w.tools.map(([icon, name, desc]) => (
                <View key={name} style={styles.tool}>
                  <View style={styles.toolIc}>
                    <Icon name={icon} size={18} color={c1} strokeWidth={2} />
                  </View>
                  <View style={styles.toolTx}>
                    <Text style={styles.toolName}>{name}</Text>
                    <Text style={styles.toolDesc}>{desc}</Text>
                  </View>
                </View>
              ))}
            </View>
            {w.help ? (
              <>
                <View style={styles.help}>
                  <Text style={styles.helpH}>
                    {p.tier === 2 ? 'التحليلات بتساعدك إزاي؟' : 'التقارير المميزة بتديك إيه؟'}
                  </Text>
                  {w.help.map((h) => (
                    <View key={h} style={styles.helpLi}>
                      <Icon name="check" size={16} color="#62E39F" strokeWidth={2.2} />
                      <Text style={styles.helpText}>{h}</Text>
                    </View>
                  ))}
                </View>
                {p.tier === 2 ? <ProPreview color={c1} /> : <ElitePreview color={c1} />}
              </>
            ) : null}
            <Text style={styles.who}>
              <Text style={styles.bold}>تختارها لو:</Text> {w.who}
            </Text>
            <PackageCta pkg={p} membership={membership} {...cta} />
          </View>
        );
      })}

      <View style={styles.card}>
        <Text style={styles.h3}>ساعدني أختار</Text>
        <Text style={styles.cap}>اختار اللي ينطبق عليك، وهنقترح الباقة اللي أدواتها تناسبك.</Text>
        <View style={styles.wyq}>
          {QUESTIONS.map(([k, label]) => {
            const on = q[k];
            return (
              <Pressable
                key={k}
                onPress={() => {
                  void Haptics.selectionAsync();
                  setQ((v) => ({ ...v, [k]: !v[k] }));
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                style={[styles.q, on && styles.qOn]}>
                <View style={[styles.bx, on && styles.bxOn]}>
                  {on ? <Icon name="check" size={14} color="#FFFFFF" strokeWidth={2.6} /> : null}
                </View>
                <Text style={styles.qText}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.rec}>
          <Text style={styles.recLabel}>الأنسب لاحتياجك دلوقتي</Text>
          <View style={styles.recName}>
            <Icon name="crown" size={20} color={r1} strokeWidth={2} />
            <Text style={styles.recNameText}>{TIER_NAMES[rec]}</Text>
          </View>
          <Text style={styles.recLabel}>اقتراح حسب الأدوات اللي محتاجها، مش توقّع لأرباحك.</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.h3}>ثابت في كل الباقات</Text>
        {SAME.map(([a, b], i) => (
          <View key={a} style={[styles.same, i === SAME.length - 1 && styles.sameLast]}>
            <Text style={styles.sameA}>{a}</Text>
            <Text style={styles.sameB}>{b}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.h3}>أسئلة شائعة</Text>
        {FAQ.map(([qq, a], i) => {
          const open = faq === i;
          return (
            <View key={qq} style={[styles.faq, i === FAQ.length - 1 && styles.faqLast]}>
              <Pressable
                onPress={() => setFaq(open ? null : i)}
                accessibilityState={{ expanded: open }}
                style={styles.faqBtn}>
                <Text style={styles.faqQ}>{qq}</Text>
                <View style={open && styles.flip}>
                  <Icon name="down" size={16} color={SD.muted} strokeWidth={2} />
                </View>
              </Pressable>
              {open ? <Text style={styles.faqA}>{a}</Text> : null}
            </View>
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 12,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  head: {
    marginTop: 0,
    borderColor: '#3B2E86',
    backgroundImage: `linear-gradient(180deg, #1C1650, ${SD.surface})`,
  },
  h3: {
    marginBottom: 6,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
    textAlign: 'right',
  },
  headCap: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 21,
    color: SD.muted,
    textAlign: 'right',
  },
  cap: {
    marginBottom: 10,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  bold: {
    fontFamily: fonts.bold,
    color: SD.ink,
  },
  wyt: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  tn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  tnText: {
    fontFamily: fonts.latinBold,
    fontSize: 18,
    lineHeight: 24,
  },
  pr: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 24,
    color: SD.muted,
  },
  prBig: {
    fontFamily: fonts.latinBold,
    fontSize: 20,
    color: SD.ink,
  },
  wyl: {
    marginBottom: 8,
    fontFamily: fonts.bold,
    fontSize: 12.5,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  tools: {
    gap: 8,
  },
  tool: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 10,
    padding: 10,
    borderRadius: 14,
    backgroundColor: SD.surface3,
  },
  toolIc: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  toolTx: {
    flex: 1,
  },
  toolName: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: SD.ink,
    textAlign: 'right',
  },
  toolDesc: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: SD.muted,
    textAlign: 'right',
  },
  help: {
    gap: 6,
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#4A4F8A',
  },
  helpH: {
    fontFamily: fonts.extrabold,
    fontSize: 13.5,
    lineHeight: 20,
    color: SD.ink,
    textAlign: 'right',
  },
  helpLi: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 8,
  },
  helpText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: SD.ink,
    textAlign: 'right',
  },
  prev: {
    marginTop: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: '#0F1338',
  },
  prevH: {
    marginBottom: 8,
    fontFamily: fonts.bold,
    fontSize: 11.5,
    lineHeight: 16,
    color: SD.muted,
    textAlign: 'right',
  },
  fun: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  funRow: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  funBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: SD.surface3,
  },
  funValue: {
    fontFamily: fonts.latinBold,
    fontSize: 15,
    lineHeight: 20,
    color: SD.ink,
  },
  funLabel: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 14,
    color: SD.muted,
  },
  pvr: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  pvrLabel: {
    width: 92,
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    lineHeight: 18,
    color: SD.ink,
    textAlign: 'right',
  },
  pvrTrack: {
    flex: 1,
    flexDirection: 'row-reverse',
  },
  pvrFill: {
    height: 10,
    borderRadius: 4,
  },
  pvrValue: {
    width: 40,
    fontFamily: fonts.latinBold,
    fontSize: 12.5,
    lineHeight: 18,
    color: SD.ink,
    textAlign: 'left',
  },
  pvn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  pvnText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.earn,
    textAlign: 'right',
  },
  pvf: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: SD.surface3,
  },
  pvfText: {
    fontFamily: fonts.latinSemibold,
    fontSize: 12,
    lineHeight: 16,
    color: SD.ink,
  },
  who: {
    marginVertical: 12,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 21,
    color: SD.muted,
    textAlign: 'right',
  },
  wyq: {
    gap: 8,
  },
  q: {
    minHeight: 48,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: SD.surface3,
  },
  qOn: {
    borderColor: colors.violet,
    backgroundColor: SD.violetSoft,
  },
  bx: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: SD.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bxOn: {
    borderColor: colors.violet,
    backgroundColor: colors.violet,
  },
  qText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    lineHeight: 20,
    color: SD.ink,
    textAlign: 'right',
  },
  rec: {
    gap: 2,
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#4B2E9A',
    backgroundImage: 'linear-gradient(135deg, rgba(122,0,255,0.22), rgba(230,43,217,0.12))',
  },
  recLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  recName: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  recNameText: {
    fontFamily: fonts.latinBold,
    fontSize: 20,
    lineHeight: 26,
    color: SD.ink,
  },
  same: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  sameLast: {
    borderBottomWidth: 0,
  },
  sameA: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
  },
  sameB: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: SD.muted,
    textAlign: 'left',
  },
  faq: {
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  faqLast: {
    borderBottomWidth: 0,
  },
  faqBtn: {
    minHeight: 48,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  faqQ: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 13.5,
    lineHeight: 20,
    color: SD.ink,
    textAlign: 'right',
  },
  flip: {
    transform: [{ rotate: '180deg' }],
  },
  faqA: {
    marginBottom: 12,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 21,
    color: SD.muted,
    textAlign: 'right',
  },
});
