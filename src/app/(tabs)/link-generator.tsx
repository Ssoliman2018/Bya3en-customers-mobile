import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/ui/Chip';
import { DashedBox } from '@/components/ui/DashedBox';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { type LinkSummary, fmt } from '@/features/seller/demo';
import { LinkCard } from '@/features/seller/LinkCard';
import { useLinkProduct } from '@/features/seller/linkgen/api';
import { ProductPicker } from '@/features/seller/linkgen/ProductPicker';
import { QrCode } from '@/features/seller/linkgen/QrCode';
import {
  type ShareChannel,
  linkDisplay,
  linkUrl,
  newLinkCode,
  promoCaption,
  productHash,
  shareToChannel,
  useSellerCode,
  useSellerLinks,
} from '@/features/seller/links';
import { MembershipBanner } from '@/features/seller/membership/Banner';
import { useMembership } from '@/features/seller/membership/model';
import { SD, SimTag, STATUS } from '@/features/seller/ui';
import { copyText } from '@/lib/clipboard';
import { commissionEgp } from '@/lib/productCard';
import { useSellerLinksStore } from '@/store/sellerLinks';
import { colors, fonts } from '@/theme';

const CAMPAIGNS = ['واتساب', 'فيسبوك', 'تيليجرام', 'إنستجرام', 'جروب العيلة'];
const CHANNELS: { key: ShareChannel; label: string; bg: string; logo: string }[] = [
  { key: 'whatsapp', label: 'شارك على واتساب', bg: '#25A244', logo: 'W' },
  { key: 'facebook', label: 'شارك على فيسبوك', bg: '#1877F2', logo: 'f' },
  { key: 'telegram', label: 'شارك على تيليجرام', bg: '#229ED9', logo: 'T' },
];

type GenState = 'idle' | 'busy' | 'done';

export default function LinkGeneratorScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const paramId = params.id ?? null;
  const sellerCode = useSellerCode();
  const allLinks = useSellerLinks();
  const addLink = useSellerLinksStore((s) => s.add);
  const generatedCount = useSellerLinksStore((s) => s.links.length);
  const [toast, showToast] = useToast();
  const membership = useMembership();

  const [productId, setProductId] = useState<string | null>(paramId);
  const [prevParam, setPrevParam] = useState(paramId);
  const [camp, setCamp] = useState(CAMPAIGNS[0]);
  const [state, setState] = useState<GenState>('idle');
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [picking, setPicking] = useState(false);

  if (paramId !== prevParam) {
    setPrevParam(paramId);
    setProductId(paramId);
    setState('idle');
    setCode(null);
  }

  const product = useLinkProduct(productId);
  const p = product.data ?? null;

  const scroll = useRef<ScrollViewInstance>(null);
  const resultY = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const reset = () => {
    setState('idle');
    setCode(null);
    setCopied(false);
  };

  const pickProduct = (id: string) => {
    setProductId(id);
    reset();
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  const generate = () => {
    if (!p || state === 'busy') return;
    if (membership.state === 'expired') {
      router.navigate('/membership-expired');
      return;
    }
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setState('busy');
    later(() => {
      const next = newLinkCode(p.id, generatedCount, sellerCode);
      addLink({
        code: next,
        productId: p.id,
        productName: p.nameAr,
        imageUrl: p.imageUrl,
        camp,
        createdAt: new Date().toISOString(),
      });
      setCode(next);
      setState('done');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast('لينكك اتولّد (تجريبي). انسخه أو شاركه على طول.');
      later(() => scroll.current?.scrollTo({ y: Math.max(0, resultY.current - 60), animated: true }), 80);
    }, 900);
  };

  const copyResult = async () => {
    if (!code) return;
    if (await copyText(linkUrl(code))) {
      void Haptics.selectionAsync();
      setCopied(true);
      later(() => setCopied(false), 1600);
    }
  };

  const copyLink = useCallback(
    async (l: LinkSummary) => {
      if (await copyText(linkUrl(l.code))) showToast('اتنسخ اللينك');
    },
    [showToast],
  );
  const shareLink = useCallback((l: LinkSummary) => {
    void Share.share({ message: `${l.productName}\n${linkUrl(l.code)}` });
  }, []);
  const newForSame = useCallback((l: LinkSummary) => {
    setProductId(l.productId);
    setState('idle');
    setCode(null);
    scroll.current?.scrollTo({ y: 0, animated: true });
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.sh, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.navigate('/promote'))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          style={styles.iconbtn}>
          <Icon name="back" size={24} color={SD.ink} strokeWidth={2} />
        </Pressable>
        <View style={styles.shText}>
          <Text style={styles.h1}>مولّد اللينكات</Text>
          <Text style={styles.sub}>
            لينك خاص بيك عليه كود <Text style={styles.num}>{sellerCode}</Text>
          </Text>
        </View>
      </View>

      <ScrollView ref={scroll} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <SimTag />
        {membership.state === 'expired' ? <MembershipBanner membership={membership} /> : null}

        <View style={[styles.card3, styles.first]}>
          {product.isLoading || !p ? (
            <View style={styles.loading}>
              {product.isLoading ? (
                <ActivityIndicator color={SD.muted} />
              ) : (
                <Text style={styles.cap}>المنتج ده مش متاح دلوقتي. اختار منتج تاني.</Text>
              )}
            </View>
          ) : (
            <>
              <View style={styles.lgProd}>
                <Image source={p.imageUrl} style={styles.lgIm} contentFit="cover" />
                <View style={styles.lgTx}>
                  <Text style={styles.lgName} numberOfLines={2}>
                    {p.nameAr}
                  </Text>
                  <Text style={styles.lgStore}>{p.sellerName}</Text>
                  <Pressable
                    onPress={() => setPicking(true)}
                    style={({ pressed }) => [styles.ghost, pressed && styles.pressed]}
                    accessibilityRole="button">
                    <Icon name="search" size={16} color={SD.accent} strokeWidth={2} />
                    <Text style={styles.ghostText}>غيّر المنتج</Text>
                  </Pressable>
                </View>
              </View>
              <View style={styles.lgStats}>
                <View style={styles.stat}>
                  <Text style={styles.statLabel}>سعر المنتج</Text>
                  <Text style={styles.statValue}>{fmt(p.priceEgp)}</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statLabel}>العمولة</Text>
                  <Text style={styles.statValue}>{p.commissionRate}%</Text>
                </View>
                <View style={[styles.stat, styles.statEarn]}>
                  <Text style={styles.statLabel}>ربحك المتوقع</Text>
                  <Text style={[styles.statValue, { color: SD.earn }]}>{fmt(commissionEgp(p))} EGP</Text>
                </View>
              </View>
            </>
          )}
        </View>

        <View style={styles.card3}>
          <Text style={styles.h3}>هتشاركه فين؟</Text>
          <Text style={styles.cap}>بيساعدك تعرف أنهي مكان بيجيب مبيعات أكتر.</Text>
          <View style={styles.camp}>
            {CAMPAIGNS.map((c) => (
              <Chip
                key={c}
                dark
                small
                label={c}
                on={camp === c}
                onPress={() => {
                  void Haptics.selectionAsync();
                  setCamp(c);
                  if (state === 'done') reset();
                }}
              />
            ))}
          </View>
          {state !== 'done' ? (
            <Pressable
              onPress={generate}
              disabled={!p || state === 'busy'}
              accessibilityRole="button"
              style={({ pressed }) => [styles.gen, !p && styles.genDisabled, pressed && styles.pressed]}>
              {state === 'busy' ? (
                <>
                  <ActivityIndicator color={colors.navy} />
                  <Text style={styles.genText}>بيتولّد…</Text>
                </>
              ) : (
                <>
                  <Icon name="link" size={20} color={colors.navy} strokeWidth={2} />
                  <Text style={styles.genText}>ولّد اللينك</Text>
                </>
              )}
            </Pressable>
          ) : null}
        </View>

        {state === 'done' && code && p ? (
          <Animated.View
            entering={FadeIn.duration(300)}
            onLayout={(e) => {
              resultY.current = e.nativeEvent.layout.y;
            }}
            style={styles.card3}>
            <View style={styles.h3Row}>
              <Text style={styles.h3}>لينكك جاهز</Text>
              <View style={[styles.badge, { backgroundColor: STATUS.available.bg }]}>
                <Icon name="wallet" size={13} color={STATUS.available.fg} strokeWidth={2} />
                <Text style={[styles.badgeText, { color: STATUS.available.fg }]}>شغّال (تجريبي)</Text>
              </View>
            </View>

            <DashedBox color={colors.orange} radius={14} style={styles.lk}>
              <Pressable
                onPress={() => void copyResult()}
                style={({ pressed }) => [styles.copyBtn, copied && styles.copied, pressed && styles.pressed]}
                accessibilityRole="button">
                <Icon name={copied ? 'check' : 'copy'} size={16} color={colors.navy} strokeWidth={2} />
                <Text style={styles.copyText}>{copied ? 'اتنسخ' : 'انسخ'}</Text>
              </Pressable>
              <Text style={styles.lkCode} selectable>
                {linkDisplay(code)}
              </Text>
            </DashedBox>

            <View style={styles.qrw}>
              <View style={styles.qrb} accessibilityLabel="QR تجريبي">
                <QrCode seed={(productHash(p.id) % 1000) * 7 + code.length} size={116} />
              </View>
              <View style={styles.sharegrid}>
                {CHANNELS.map((ch) => (
                  <Pressable
                    key={ch.key}
                    onPress={() => void shareToChannel(ch.key, promoCaption(p, linkUrl(code)), linkUrl(code))}
                    style={({ pressed }) => [styles.sbtn, { backgroundColor: ch.bg }, pressed && styles.pressed]}
                    accessibilityRole="button">
                    <View style={styles.sbtnLogo}>
                      <Text style={styles.sbtnLogoText}>{ch.logo}</Text>
                    </View>
                    <Text style={styles.sbtnText}>{ch.label}</Text>
                  </Pressable>
                ))}
                <Pressable
                  onPress={() => showToast('حفظ الـ QR لسه تجريبي في النسخة دي')}
                  style={({ pressed }) => [styles.sbtn, { backgroundColor: SD.surface3 }, pressed && styles.pressed]}
                  accessibilityRole="button">
                  <View style={styles.sbtnLogo}>
                    <Icon name="download" size={14} color="#FFFFFF" strokeWidth={2.2} />
                  </View>
                  <Text style={styles.sbtnText}>احفظ الـ QR</Text>
                </Pressable>
              </View>
            </View>

            <Pressable onPress={reset} style={({ pressed }) => [styles.ghostWide, pressed && styles.pressed]}>
              <Icon name="plus" size={16} color={SD.accent} strokeWidth={2} />
              <Text style={styles.ghostText}>ولّد لينك تاني</Text>
            </Pressable>
            <Text style={[styles.cap, styles.note]}>
              لينك تجريبي مش شغّال فعلياً. في النسخة الحقيقية أي طلب خلال 7 أيام من آخر ضغطة هيتحسب لك.
            </Text>
          </Animated.View>
        ) : null}

        <View style={styles.card3}>
          <View style={styles.h3Row}>
            <Text style={styles.h3}>آخر لينكاتك</Text>
            <Pressable
              onPress={() => router.navigate('/links')}
              hitSlop={8}
              style={styles.lnk}
              accessibilityRole="button">
              <Text style={styles.lnkText}>
                كل اللينكات (<Text style={styles.num}>{allLinks.length}</Text>)
              </Text>
              <Icon name="fwd" size={14} color={SD.accent} strokeWidth={2} />
            </Pressable>
          </View>
          <Text style={styles.cap}>تقدر تنسخ أو تشارك أي لينك قديم من غير ما تولّد واحد جديد.</Text>
          <View style={styles.lcards}>
            {allLinks.slice(0, 3).map((l) => (
              <LinkCard key={l.code} link={l} nested onCopy={copyLink} onShare={shareLink} onNew={newForSame} />
            ))}
          </View>
        </View>
      </ScrollView>

      {toast}
      <ProductPicker
        visible={picking}
        selectedId={p?.id ?? null}
        onClose={() => setPicking(false)}
        onPick={(picked) => {
          setPicking(false);
          later(() => pickProduct(picked.id), 150);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SD.bg,
  },
  sh: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  iconbtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shText: {
    flex: 1,
  },
  h1: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 28,
    color: SD.ink,
    textAlign: 'right',
  },
  sub: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: SD.muted,
    textAlign: 'right',
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  scroll: {
    paddingBottom: 24,
  },
  card3: {
    marginTop: 12,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  first: {
    marginTop: 0,
  },
  loading: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lgProd: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  lgIm: {
    width: 88,
    height: 88,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  lgTx: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-end',
  },
  lgName: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 21,
    color: SD.ink,
    textAlign: 'right',
  },
  lgStore: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
  },
  ghost: {
    marginTop: 6,
    minHeight: 36,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: SD.border,
  },
  ghostWide: {
    marginTop: 12,
    minHeight: 36,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: SD.border,
  },
  ghostText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: SD.accent,
  },
  lgStats: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginTop: 12,
  },
  stat: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: SD.surface3,
  },
  statEarn: {
    backgroundColor: 'rgba(255,138,0,0.14)',
    boxShadow: 'inset 0 0 0 1px rgba(255,138,0,0.5)',
  },
  statLabel: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: SD.muted,
  },
  statValue: {
    fontFamily: fonts.latinBold,
    fontSize: 16,
    lineHeight: 22,
    color: SD.ink,
  },
  h3Row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  h3: {
    marginBottom: 4,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
    textAlign: 'right',
  },
  cap: {
    marginBottom: 10,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  note: {
    marginTop: 10,
    marginBottom: 0,
  },
  camp: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  gen: {
    marginTop: 14,
    minHeight: 54,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: colors.orange,
    boxShadow: '0 10px 30px rgba(255,138,0,0.35)',
  },
  genDisabled: {
    backgroundColor: SD.surface3,
    boxShadow: 'none',
  },
  genText: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.navy,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  badge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
    paddingLeft: 10,
    paddingRight: 8,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 18,
  },
  lk: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,138,0,0.08)',
  },
  lkCode: {
    flex: 1,
    paddingVertical: 4,
    fontFamily: fonts.latinSemibold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
    textAlign: 'left',
  },
  copyBtn: {
    minHeight: 36,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.orange,
  },
  copied: {
    backgroundColor: STATUS.available.fg,
  },
  copyText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.navy,
  },
  qrw: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 14,
    marginTop: 14,
  },
  qrb: {
    width: 132,
    height: 132,
    padding: 8,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  sharegrid: {
    flex: 1,
    gap: 8,
  },
  sbtn: {
    height: 38,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  sbtnLogo: {
    width: 24,
    height: 24,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  sbtnLogoText: {
    fontFamily: fonts.latinExtrabold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  sbtnText: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  lnk: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 2,
  },
  lnkText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.accent,
    textDecorationLine: 'underline',
  },
  lcards: {
    gap: 10,
  },
});
