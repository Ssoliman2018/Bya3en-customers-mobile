import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { useProductDetails, useSameStore, useSimilarProducts } from '@/features/product/api';
import { BuyBar, MAX_QTY } from '@/features/product/BuyBar';
import { type DetailTab, DetailTabs } from '@/features/product/DetailTabs';
import { GALLERY_HEIGHT, Gallery } from '@/features/product/Gallery';
import { ProductRail } from '@/features/product/ProductRail';
import { InfoAccordion, StoreCard } from '@/features/product/StoreInfo';
import {
  ColorOptions,
  CommissionPanel,
  DeliveryHero,
  FREE_SHIPPING_MIN,
  PriceCard,
  SizeOptions,
  TitleBlock,
} from '@/features/product/Summary';
import { HEART } from '@/features/product/tokens';
import { useBalance } from '@/features/seller/ledger';
import { LinkError, createLink, productPageUrl, promoCaption, useAffiliateShare } from '@/features/seller/links';
import { useCartCount, useCartStore } from '@/store/cart';
import { useCatalogStore } from '@/store/catalog';
import { useFavoritesStore, useIsFavorite } from '@/store/favorites';
import { useModeStore } from '@/store/mode';
import { useRecentStore } from '@/store/recent';
import { colors, fonts, formatNumber } from '@/theme';
import type { ProductCardData } from '@/types/product';

const STICKY_AFTER = 380;

const SIZE_TITLE: Record<string, string> = {
  mobiles: 'السعة',
  market: 'الوزن',
};

/** Stable demo numbers per product (prototype derives them from the numeric id). */
function seedOf(id: string) {
  return parseInt(id.replace(/-/g, '').slice(0, 8), 16) || 0;
}

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const sell = useModeStore((s) => s.mode === 'sell');
  const cartCount = useCartCount();
  const addToCart = useCartStore((s) => s.add);
  const fav = useIsFavorite(id ?? '');
  const toggleFav = useFavoritesStore((s) => s.toggle);
  const recordView = useRecentStore((s) => s.record);
  const openCatalog = useCatalogStore((s) => s.open);

  const details = useProductDetails(id);
  const p = details.data;
  const similar = useSimilarProducts(p);
  const sameStore = useSameStore(p);

  const [colorIdx, setColorIdx] = useState(0);
  const [sizeIdx, setSizeIdx] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [projection, setProjection] = useState(10);
  const myShare = useAffiliateShare(id, sell);
  const balance = useBalance();
  const [tab, setTab] = useState<DetailTab>('specs');
  const [added, setAdded] = useState(false);

  const scroll = useRef<Animated.ScrollView>(null);
  const tabsY = useRef(0);
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });
  const stickyStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: withTiming(scrollY.value > STICKY_AFTER ? 0 : -140, {
          duration: 200,
        }),
      },
    ],
  }));

  useEffect(() => {
    if (!p) return;
    recordView({
      productId: p.id,
      nameAr: p.nameAr,
      priceEgp: p.priceEgp,
      imageUrl: p.imageUrl,
    });
  }, [p, recordView]);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1400);
    return () => clearTimeout(t);
  }, [added]);

  const size = p?.sizes.length ? p.sizes[sizeIdx ?? p.defaultSizeIndex ?? 0] : null;
  const activeSizeIdx = p?.sizes.length ? (sizeIdx ?? p.defaultSizeIndex ?? 0) : 0;
  const color = p?.colors[colorIdx] ?? null;
  const delta = size?.priceDelta ?? 0;
  const price = (p?.priceEgp ?? 0) + delta;
  const old = p?.compareAtEgp ? p.compareAtEgp + delta : null;
  const discount = old && old > price ? Math.round(((old - price) / old) * 100) : 0;

  const photos = useMemo(() => {
    if (!p) return [];
    const forColor = color ? p.photos.filter((ph) => ph.colorHex === color.hex) : [];
    if (forColor.length) return forColor;
    const neutral = p.photos.filter((ph) => !ph.colorHex);
    return neutral.length ? neutral : p.photos;
  }, [p, color]);

  const optionsLabel = [color?.nameAr, size?.label].filter(Boolean).join(' · ') || undefined;
  const seed = p ? seedOf(p.id) : 0;

  const openProduct = (x: ProductCardData) => router.push(`/product/${x.id}`);

  const goCatalog = (opts: Parameters<typeof openCatalog>[0]) => {
    openCatalog(opts);
    router.navigate('/categories');
  };

  const add = () => {
    if (!p) return false;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addToCart(
      {
        productId: p.id,
        nameAr: p.nameAr,
        priceEgp: price,
        imageUrl: photos[0]?.url ?? p.imageUrl,
        options: optionsLabel,
        colorIndex: p.colors.length ? colorIdx : null,
        sizeIndex: p.sizes.length ? activeSizeIdx : null,
      },
      sell ? 1 : qty,
    );
    setAdded(true);
    return true;
  };

  /** In sell mode the shared link is the seller's own, so orders from it earn a commission. */
  const sellerLink = async () => {
    if (!p) return null;
    try {
      return (await createLink(p.id, 'copy')).url;
    } catch (e) {
      Alert.alert('هنشارك لينك عادي', e instanceof LinkError ? e.message : 'ما قدرناش نعمل لينكك دلوقتي.');
      return null;
    }
  };

  const share = async (withRef: boolean) => {
    if (!p) return;
    const url = (withRef ? await sellerLink() : null) ?? productPageUrl(p.slug);
    void Share.share({
      message: `${p.nameAr}\n${formatNumber(price)} EGP على بياعين\n${url}`,
    });
  };

  const promote = async () => {
    if (!p) return;
    const url = (await sellerLink()) ?? productPageUrl(p.slug);
    void Share.share({ message: promoCaption({ nameAr: p.nameAr, priceEgp: price }, url) });
  };

  const showReviews = () => {
    setTab('reviews');
    scroll.current?.scrollTo({
      y: Math.max(0, tabsY.current - insets.top - 60),
      animated: true,
    });
  };

  const header = (
    <View style={[styles.hdr, { top: insets.top + 6 }]} pointerEvents="box-none">
      <RoundButton label="رجوع" onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))}>
        <Icon name="back" size={24} color={colors.ink} />
      </RoundButton>
      <View style={styles.hdrGroup}>
        <RoundButton label="مشاركة" onPress={() => void share(sell)}>
          <Icon name="share" size={22} color={colors.ink} />
        </RoundButton>
        <RoundButton
          label="المفضلة"
          selected={fav}
          onPress={() => {
            if (!id) return;
            Haptics.selectionAsync();
            toggleFav(id);
          }}>
          <Icon name="heart" size={22} color={fav ? HEART : colors.ink} fill={fav ? HEART : 'none'} />
        </RoundButton>
        <RoundButton label="السلة" onPress={() => router.navigate('/cart')}>
          <Icon name="cart" size={22} color={colors.ink} />
          {cartCount ? (
            <View style={styles.cnt}>
              <Text style={styles.cntText}>{cartCount}</Text>
            </View>
          ) : null}
        </RoundButton>
      </View>
    </View>
  );

  if (!p) {
    return (
      <View style={styles.root}>
        <View style={styles.placeholderGal} />
        {header}
        <View style={styles.state}>
          {details.isError ? (
            <>
              <Text style={styles.stateTitle}>مقدرناش نحمّل المنتج</Text>
              <Pressable accessibilityRole="button" onPress={() => details.refetch()} style={styles.retry}>
                <Text style={styles.retryText}>جرّب تاني</Text>
              </Pressable>
            </>
          ) : (
            <ActivityIndicator color={colors.violet} />
          )}
        </View>
      </View>
    );
  }

  const freeShipping = p.freeShipping || price >= FREE_SHIPPING_MIN;
  const warranty = p.specs.find((s) => s.label === 'الضمان')?.value ?? null;
  const storeFilter = { merchantId: p.store.merchantId, name: p.store.name };
  const storeProducts = (sameStore.data?.products ?? []).filter((x) => x.id !== p.id).slice(0, 6);

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        ref={scroll}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <Gallery photos={photos} resetKey={color?.hex ?? 'default'} />

        <View style={styles.body}>
          <TitleBlock
            p={p}
            onBrand={() => p.brand && goCatalog({ filters: { brands: [p.brand] } })}
            onReviews={showReviews}
          />
          <PriceCard price={price} old={old} discount={discount} />

          {sell && myShare.data ? (
            <CommissionPanel
              price={price}
              rate={myShare.data}
              projection={projection}
              onProjection={setProjection}
              holdDays={balance.data?.holdDays ?? 21}
            />
          ) : sell && myShare.isSuccess ? (
            <Text style={styles.noShare}>المنتج ده مش متاح للترويج دلوقتي، فمفيش عليه عمولة.</Text>
          ) : null}

          <ColorOptions options={p.colors} value={colorIdx} onChange={setColorIdx} />
          <SizeOptions
            title={SIZE_TITLE[p.categoryId ?? ''] ?? 'المقاس'}
            options={p.sizes}
            value={activeSizeIdx}
            onChange={setSizeIdx}
          />

          <DeliveryHero fast={p.fastDelivery} free={freeShipping} />

          <StoreCard
            store={p.store}
            rating={sameStore.data?.rating ?? null}
            itemsCount={sameStore.data?.itemsCount ?? null}
            onVisit={() => goCatalog({ store: storeFilter })}
            onAsk={() => Alert.alert('قريباً', 'الشات مع التاجر جاي قريب.')}
          />

          <InfoAccordion fast={p.fastDelivery} freeShipping={freeShipping} city={p.store.city} warranty={warranty} />

          <View onLayout={(e) => (tabsY.current = e.nativeEvent.layout.y + GALLERY_HEIGHT)}>
            <DetailTabs
              tab={tab}
              onTab={setTab}
              specs={p.specs}
              brand={p.brand}
              colorName={color?.nameAr ?? null}
              productCode={`BYN-${String(100000 + (seed % 900000)).slice(0, 6)}`}
              nameAr={p.nameAr}
              storeName={p.store.name}
              descriptionAr={p.descriptionAr}
              highlights={p.highlights}
              rating={p.rating}
              reviewsCount={p.reviewsCount}
            />
          </View>

          <ProductRail title="منتجات مشابهة" products={similar.data ?? []} onPressProduct={openProduct} />
          <ProductRail
            title="من نفس المتجر"
            products={storeProducts}
            onPressProduct={openProduct}
            onPressAll={() => goCatalog({ store: storeFilter })}
          />

          <Text style={styles.footNote}>بيانات المنتج والتاجر والتقييمات تجريبية.</Text>
        </View>
      </Animated.ScrollView>

      <Animated.View style={[styles.sticky, { paddingTop: insets.top + 14 }, stickyStyle]} pointerEvents="none">
        <Text style={styles.stickyText} numberOfLines={1}>
          {p.nameAr}
        </Text>
      </Animated.View>

      {header}

      <BuyBar
        sell={sell}
        qty={qty}
        onQty={(n) => {
          Haptics.selectionAsync();
          setQty(Math.max(1, Math.min(MAX_QTY, n)));
        }}
        added={added}
        onAdd={add}
        onBuyNow={() => {
          if (add()) router.navigate('/cart');
        }}
        onPromote={() => void promote()}
        onLink={() => router.navigate({ pathname: '/link-generator', params: { id: p.id } })}
      />
    </View>
  );
}

function RoundButton({
  label,
  selected,
  onPress,
  children,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected != null ? { selected } : undefined}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [styles.roundBtn, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface100,
  },
  content: {
    paddingBottom: 16,
  },
  noShare: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.surface200,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 20,
    color: colors.navy,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  body: {
    marginTop: -24,
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 8,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.surface100,
  },
  hdr: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
  },
  hdrGroup: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    boxShadow: '0 2px 8px rgba(11,15,46,0.12)',
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
  cnt: {
    position: 'absolute',
    top: -2,
    left: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.orange,
  },
  cntText: {
    fontFamily: fonts.latinBold,
    fontSize: 10,
    lineHeight: 18,
    color: colors.inkOnOrange,
  },
  sticky: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingBottom: 12,
    paddingLeft: 152,
    paddingRight: 60,
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stickyText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  footNote: {
    marginTop: 16,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 18,
    color: colors.inkMuted,
    textAlign: 'center',
  },
  placeholderGal: {
    height: GALLERY_HEIGHT,
    backgroundColor: colors.surface300,
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stateTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
  },
  retry: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.violetSoft,
  },
  retryText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.accentText,
  },
});
