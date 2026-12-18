import { router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';

import { AffiliateTeaser } from '@/features/home/AffiliateTeaser';
import {
  useBestSellers,
  useFlashDeals,
  useHomeBanners,
  useHomeCategories,
  useHomeFeatured,
  useTrendingProducts,
  type HomeBanner,
} from '@/features/home/api';
import { fallbackCategories } from '@/features/home/assets';
import { BannerCarousel } from '@/features/home/BannerCarousel';
import { BestSellers } from '@/features/home/BestSellers';
import { BrandGrid } from '@/features/home/BrandGrid';
import { BudgetGrid } from '@/features/home/BudgetGrid';
import { CategoryGrid } from '@/features/home/CategoryGrid';
import { FeaturedBento } from '@/features/home/FeaturedBento';
import { FlashDeals } from '@/features/home/FlashDeals';
import { HomeHeader } from '@/features/home/HomeHeader';
import { PerksRow } from '@/features/home/PerksRow';
import { RecentlyViewed } from '@/features/home/RecentlyViewed';
import { TrendingSection } from '@/features/home/TrendingSection';
import { enterSellMode } from '@/features/seller/api';
import { useCatalogStore } from '@/store/catalog';
import { useModeStore } from '@/store/mode';
import { colors } from '@/theme';

export default function HomeScreen() {
  const banners = useHomeBanners();
  const categories = useHomeCategories();
  const flashDeals = useFlashDeals();
  const featured = useHomeFeatured();
  const trending = useTrendingProducts();
  const bestSellers = useBestSellers();
  const mode = useModeStore((s) => s.mode);
  const openCatalogState = useCatalogStore((s) => s.open);

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('dark');
    }, []),
  );

  const openCatalog = (opts?: Parameters<typeof openCatalogState>[0]) => {
    openCatalogState(opts);
    router.navigate('/categories');
  };

  const openBanner = (banner: HomeBanner) => {
    if (banner.linkType === 'url' && banner.linkValue) {
      Linking.openURL(banner.linkValue);
    } else if (banner.linkType === 'category') {
      openCatalog({ cat: banner.linkValue });
    }
  };

  const openProduct = (productId: string) => router.push(`/product/${productId}`);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View pointerEvents="none" style={styles.overscroll} />
      <HomeHeader onSearch={(q) => openCatalog({ q })} />
      <BannerCarousel banners={banners.data ?? []} loading={banners.isPending} onPress={openBanner} />
      <CategoryGrid
        categories={categories.data?.length ? categories.data : fallbackCategories}
        onPressCategory={(c) => openCatalog({ cat: c.id })}
        onPressAll={() => openCatalog()}
      />
      {mode === 'sell' ? null : <AffiliateTeaser onStart={() => void enterSellMode()} />}
      <FlashDeals deals={flashDeals.data ?? []} onPressDeal={(d) => openProduct(d.id)} />
      <FeaturedBento
        items={featured.data ?? []}
        onPressItem={(f) => openProduct(f.productId)}
        onPressAll={() => openCatalog()}
      />
      <BudgetGrid onPressRange={(price) => openCatalog({ filters: { price } })} />
      <BrandGrid onPressBrand={(brand) => openCatalog({ filters: { brands: [brand] } })} />
      <TrendingSection
        products={trending.data ?? []}
        onPressSearch={(q) => openCatalog({ q })}
        onPressProduct={(p) => openProduct(p.id)}
      />
      <RecentlyViewed onPressProduct={(p) => openProduct(p.productId)} />
      <PerksRow />
      <BestSellers
        products={bestSellers.data ?? []}
        onPressProduct={(p) => openProduct(p.id)}
        onPressAll={() => openCatalog({ sort: mode === 'sell' ? 'comm' : 'pop' })}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface100,
  },
  content: {
    paddingBottom: 24,
  },
  overscroll: {
    position: 'absolute',
    top: -1000,
    left: 0,
    right: 0,
    height: 1000,
    backgroundColor: colors.navy,
  },
});
