import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProductCard } from '@/components/product/ProductCard';
import { ProductListCard } from '@/components/product/ProductListCard';
import { Chip } from '@/components/ui/Chip';
import { Icon, type IconName } from '@/components/ui/Icon';
import { type CatalogQuery, useCatalogCategories, useCatalogProducts } from '@/features/catalog/api';
import { FilterSheet } from '@/features/catalog/FilterSheet';
import { SortSheet } from '@/features/catalog/SortSheet';
import { useCartCount } from '@/store/cart';
import { activeFilterCount, type QuickFilter, SORTS, useCatalogStore } from '@/store/catalog';
import { useFavoritesStore } from '@/store/favorites';
import { useModeStore } from '@/store/mode';
import { colors, fonts, formatNumber } from '@/theme';
import type { ProductCardData } from '@/types/product';

const HEART = '#E0245E';

type CatChip = { id: string | null; nameAr: string };

const QUICK: {
  key: QuickFilter;
  label: string;
  icon?: IconName;
  latin?: boolean;
}[] = [
  { key: 'free', label: 'توصيل مجاني', icon: 'truck' },
  { key: 'fast', label: 'يوصل بكرة', icon: 'bolt' },
  { key: 'disc', label: 'عليه خصم' },
  { key: 'r4', label: '4.5+', icon: 'star', latin: true },
];

/** Listing screen (prototype `Listing()`); home links pre-filter it via `useCatalogStore.open`. */
export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const sell = useModeStore((s) => s.mode === 'sell');
  const cartCount = useCartCount();
  const favIds = useFavoritesStore((s) => s.ids);
  const { cat, store, q, sort, filters, view, favoritesOnly } = useCatalogStore();
  const { setCat, clearStore, setQ, setSort, setFilters, toggleQuick, resetFilters, setView, toggleFavoritesOnly } =
    useCatalogStore.getState();

  const [search, setSearch] = useState(q);
  const [syncedQ, setSyncedQ] = useState(q);
  const [sheet, setSheet] = useState<'sort' | 'filter' | null>(null);

  if (q !== syncedQ) {
    setSyncedQ(q);
    setSearch(q);
  }

  useEffect(() => {
    if (!sell && sort === 'comm') setSort('rel');
  }, [sell, sort, setSort]);

  const categories = useCatalogCategories();
  const catList = useMemo(() => categories.data ?? [], [categories.data]);
  const catChips = useMemo<CatChip[]>(() => [{ id: null, nameAr: 'الكل' }, ...catList], [catList]);
  const catName = cat ? (catList.find((c) => c.id === cat)?.nameAr ?? '') : 'كل المنتجات';

  const query: CatalogQuery = useMemo(
    () => ({
      cat,
      store,
      q,
      sort,
      filters,
      ids: favoritesOnly ? favIds : null,
    }),
    [cat, store, q, sort, filters, favoritesOnly, favIds],
  );
  const products = useCatalogProducts(query, catList);
  const list = products.data ?? [];

  const catBar = useRef<FlatList<CatChip>>(null);
  useEffect(() => {
    const index = catChips.findIndex((c) => c.id === cat);
    if (index > 0)
      catBar.current?.scrollToIndex({
        index,
        viewPosition: 0.5,
        animated: true,
      });
    else catBar.current?.scrollToOffset({ offset: 0, animated: true });
  }, [cat, catChips]);

  const nf = activeFilterCount(filters);
  const sortLabel = SORTS.find((s) => s.key === sort)?.label ?? '';
  const title = q ? `"${q}"` : favoritesOnly ? 'المفضلة' : store ? store.name : catName;

  const submitSearch = () => setQ(search.trim());
  const clearSearch = () => {
    setSearch('');
    setQ('');
  };

  const openProduct = (p: ProductCardData) => router.push(`/product/${p.id}`);

  const pick = (fn: () => void) => () => {
    Haptics.selectionAsync();
    fn();
  };

  const listHeader = (
    <>
      {store ? (
        <View style={styles.mchip}>
          <Icon name="store" size={16} color={colors.accentText} />
          <Text style={styles.mchipText} numberOfLines={1}>
            منتجات متجر {store.name}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="شيل فلتر المتجر"
            hitSlop={8}
            onPress={pick(clearStore)}>
            <Icon name="x" size={16} color={colors.accentText} />
          </Pressable>
        </View>
      ) : null}
      <View style={styles.lmeta}>
        <Text style={styles.lmetaText}>
          {sort === 'rel' ? 'مرتبة حسب الأكثر صلة' : 'مرتبة: '}
          {sort === 'rel' ? null : <Text style={styles.lmetaStrong}>{sortLabel}</Text>}
        </Text>
        <View style={styles.vtoggle} accessibilityRole="radiogroup" accessibilityLabel="طريقة العرض">
          {(['grid', 'list'] as const).map((v) => (
            <Pressable
              key={v}
              accessibilityRole="radio"
              accessibilityLabel={v === 'grid' ? 'شبكة' : 'قائمة'}
              accessibilityState={{ checked: view === v }}
              onPress={pick(() => setView(v))}
              style={[styles.vbtn, view === v && styles.vbtnOn]}>
              <Icon name={v} size={16} color={view === v ? colors.ink : colors.inkMuted} />
            </Pressable>
          ))}
        </View>
      </View>
    </>
  );

  const listFooter = list.length ? (
    <Text style={styles.footNote}>المنتجات والأسعار وأسماء التجار بيانات تجريبية.</Text>
  ) : undefined;

  const listEmpty = products.isPending ? (
    <ActivityIndicator style={styles.loading} color={colors.violet} />
  ) : (
    <View style={styles.empty}>
      <View style={styles.emptyIc}>
        <Icon name={favoritesOnly ? 'heart' : 'search'} size={34} color={colors.accentText} />
      </View>
      <Text style={styles.emptyTitle}>{favoritesOnly ? 'مفيش منتجات في المفضلة' : 'مفيش منتجات بالشكل ده'}</Text>
      <Text style={styles.emptyText}>
        {favoritesOnly ? 'دوس على القلب في أي منتج عشان تحفظه هنا.' : 'جرّب تشيل شوية فلاتر أو تدوّر بكلمة تانية.'}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          resetFilters();
          clearSearch();
        }}
        style={({ pressed }) => [styles.emptyBtn, pressed && styles.pressed]}>
        <Text style={styles.emptyBtnText}>امسح الفلاتر</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.root}>
      <View style={[styles.topbar, { paddingTop: insets.top + 8 }]}>
        <View style={styles.tbRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="رجوع"
            hitSlop={4}
            onPress={() => router.navigate('/')}
            style={styles.iconBtn}>
            <Icon name="back" size={24} color={colors.ink} />
          </Pressable>
          <View style={styles.tbTitle}>
            <Text style={styles.h1} numberOfLines={1} accessibilityRole="header">
              {title}
            </Text>
            <Text style={styles.sub} numberOfLines={1}>
              <Text style={styles.subNum}>{formatNumber(list.length)}</Text> منتج
              {q && cat ? ` في ${catName}` : ''}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="المفضلة"
            accessibilityState={{ selected: favoritesOnly }}
            hitSlop={4}
            onPress={pick(toggleFavoritesOnly)}
            style={styles.iconBtn}>
            <Icon
              name="heart"
              size={24}
              color={favoritesOnly ? HEART : colors.ink}
              fill={favoritesOnly ? HEART : 'none'}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="السلة"
            hitSlop={4}
            onPress={() => router.navigate('/cart')}
            style={styles.iconBtn}>
            <Icon name="cart" size={24} color={colors.ink} />
            {cartCount ? (
              <View style={styles.cnt}>
                <Text style={styles.cntText}>{cartCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        <View style={styles.lsearch} accessibilityRole="search">
          <Icon name="search" size={20} color={colors.inkMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={submitSearch}
            placeholder={`دوّر في ${catName}…`}
            placeholderTextColor={colors.inkMuted}
            accessibilityLabel="بحث"
            returnKeyType="search"
            autoCorrect={false}
            style={styles.input}
          />
          {search ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="امسح البحث"
              onPress={clearSearch}
              style={styles.clr}>
              <Icon name="x" size={14} color={colors.ink} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {sell ? (
        <View style={styles.sellbar}>
          <Icon name="coins" size={16} color={colors.earnText} />
          <Text style={styles.sellbarText}>وضع البيّاع: العمولة ظاهرة على كل منتج</Text>
        </View>
      ) : null}

      <View style={styles.bars}>
        <FlatList
          ref={catBar}
          data={catChips}
          horizontal
          inverted
          showsHorizontalScrollIndicator={false}
          keyExtractor={(c) => c.id ?? 'all'}
          contentContainerStyle={styles.catbar}
          onScrollToIndexFailed={() => undefined}
          renderItem={({ item }) => (
            <Chip small label={item.nameAr} on={item.id === cat} onPress={pick(() => setCat(item.id))} />
          )}
        />
        <FlatList
          data={['filter', 'sort', ...QUICK.map((f) => f.key)]}
          horizontal
          inverted
          showsHorizontalScrollIndicator={false}
          keyExtractor={(k) => k}
          contentContainerStyle={styles.filters}
          renderItem={({ item }) => {
            if (item === 'filter') {
              return <Chip label="فلتر" icon="filter" on={nf > 0} badge={nf} onPress={() => setSheet('filter')} />;
            }
            if (item === 'sort') {
              return (
                <Chip
                  label={sortLabel}
                  icon="sort"
                  trailingIcon="down"
                  on={sort !== 'rel'}
                  onPress={() => setSheet('sort')}
                />
              );
            }
            const f = QUICK.find((x) => x.key === item)!;
            return (
              <Chip
                label={f.label}
                icon={f.icon}
                latin={f.latin}
                on={filters[f.key]}
                onPress={pick(() => toggleQuick(f.key))}
              />
            );
          }}
        />
      </View>

      <FlatList
        key={view}
        data={list}
        numColumns={view === 'grid' ? 2 : 1}
        keyExtractor={(p) => p.id}
        columnWrapperStyle={view === 'grid' ? styles.gridRow : undefined}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        ListEmptyComponent={listEmpty}
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={products.isRefetching && !products.isPending}
            onRefresh={() => void products.refetch()}
            tintColor={colors.violet}
          />
        }
        renderItem={({ item, index }) =>
          view === 'grid' ? (
            <>
              <ProductCard product={item} onPress={openProduct} />
              {index === list.length - 1 && list.length % 2 === 1 ? <View style={styles.spacer} /> : null}
            </>
          ) : (
            <ProductListCard product={item} onPress={openProduct} />
          )
        }
      />

      <SortSheet
        visible={sheet === 'sort'}
        value={sort}
        sell={sell}
        onSelect={(s) => {
          setSort(s);
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />
      <FilterSheet
        visible={sheet === 'filter'}
        query={query}
        categories={catList}
        onApply={(f) => {
          setFilters(f);
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface100,
  },
  topbar: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: colors.surface200,
  },
  tbRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  tbTitle: {
    flex: 1,
    minWidth: 0,
  },
  h1: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 26,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sub: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  subNum: {
    fontFamily: fonts.latinMedium,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cnt: {
    position: 'absolute',
    top: 2,
    left: 0,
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
  lsearch: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    height: 44,
    marginTop: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.surface300,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  clr: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.border,
  },
  sellbar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.orangeSoft,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,138,0,0.3)',
  },
  sellbarText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: colors.earnText,
    writingDirection: 'rtl',
  },
  bars: {
    backgroundColor: colors.surface200,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  catbar: {
    gap: 8,
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  filters: {
    gap: 8,
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  gridRow: {
    flexDirection: 'row-reverse',
    gap: 12,
  },
  sep: {
    height: 12,
  },
  spacer: {
    flex: 1,
  },
  mchip: {
    marginTop: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.violetSoft,
  },
  mchipText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.accentText,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  lmeta: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 8,
  },
  lmetaText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkMuted,
    writingDirection: 'rtl',
  },
  lmetaStrong: {
    color: colors.ink,
    fontFamily: fonts.bold,
  },
  vtoggle: {
    flexDirection: 'row-reverse',
    gap: 2,
    padding: 2,
    borderRadius: 10,
    backgroundColor: colors.surface300,
  },
  vbtn: {
    width: 32,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vbtnOn: {
    backgroundColor: colors.surface200,
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  footNote: {
    marginTop: 20,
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
    writingDirection: 'rtl',
  },
  loading: {
    marginTop: 48,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyIc: {
    width: 72,
    height: 72,
    marginBottom: 12,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.violetSoft,
  },
  emptyTitle: {
    marginBottom: 4,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
    textAlign: 'center',
  },
  emptyText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 22,
    color: colors.inkMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  emptyBtn: {
    marginTop: 16,
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.violetSoft,
  },
  emptyBtnText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.accentText,
  },
  pressed: {
    opacity: 0.85,
  },
});
