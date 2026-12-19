import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

import { Chip } from '@/components/ui/Chip';
import { DashedBox } from '@/components/ui/DashedBox';
import { Icon } from '@/components/ui/Icon';
import { useCatalogCategories } from '@/features/catalog/api';
import { exitSellMode } from '@/features/seller/api';
import { shareProductLink } from '@/features/seller/links';
import { PROMOTE_SORTS, type PromoteSort, usePromoteProducts } from '@/features/seller/promote/api';
import { PromoteCard } from '@/features/seller/promote/PromoteCard';
import { ModeSwitch, SD } from '@/features/seller/ui';
import { fonts } from '@/theme';
import type { ProductCardData } from '@/types/product';

type CatItem = { id: string | null; nameAr: string };
/** Badge on the first card: says why it is first under the chosen sort. */
const TOP: Record<PromoteSort, string> = { rate: 'أعلى نسبة', earn: 'أعلى ربح', pop: 'الأكثر مبيعاً' };

export default function PromoteScreen() {
  const insets = useSafeAreaInsets();
  const categories = useCatalogCategories();
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<PromoteSort>('rate');
  const [cat, setCat] = useState<string | null>(null);
  const [min10, setMin10] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const list = useRef<FlatList<ProductCardData>>(null);

  useEffect(() => {
    const t = setTimeout(() => setQ(input.trim()), 300);
    return () => clearTimeout(t);
  }, [input]);

  const products = usePromoteProducts({ q, cat, sort, min10 }, categories.data ?? []);
  const items = products.data ?? [];

  const catItems = useMemo<CatItem[]>(
    () => [{ id: null, nameAr: 'كل الأقسام' }, ...(categories.data ?? [])],
    [categories.data],
  );

  const pick = (fn: () => void) => () => {
    void Haptics.selectionAsync();
    fn();
    list.current?.scrollToOffset({ offset: 0, animated: false });
  };

  const openProduct = useCallback((p: ProductCardData) => router.push(`/product/${p.id}`), []);
  const generate = useCallback(
    (p: ProductCardData) => router.navigate({ pathname: '/link-generator', params: { id: p.id } }),
    [],
  );
  const share = useCallback((p: ProductCardData) => void shareProductLink(p, false), []);

  const refresh = async () => {
    setRefreshing(true);
    await products.refetch();
    setRefreshing(false);
  };

  const header = (
    <View style={styles.cntRow}>
      <Text style={styles.cntText}>
        <Text style={styles.num}>{items.length}</Text> منتج مؤهل للعمولة
      </Text>
      <Text style={styles.cntText}>الأرباح المتوقعة لكل بيعة</Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.apTop, { paddingTop: insets.top + 8 }]}>
        <View style={styles.sh}>
          <View style={styles.shText}>
            <Text style={styles.h1}>منتجات للتسويق</Text>
            <Text style={styles.sub}>اختار منتج، ولّد لينكك، وابدأ تكسب</Text>
          </View>
          <ModeSwitch onShop={exitSellMode} />
        </View>

        <View style={styles.search}>
          <Icon name="search" size={20} color={SD.muted} />
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="دوّر على منتج تروّج له…"
            placeholderTextColor={SD.muted}
            returnKeyType="search"
            onSubmitEditing={() => setQ(input.trim())}
            autoCorrect={false}
            accessibilityLabel="بحث"
            style={styles.input}
          />
          {input ? (
            <Pressable
              onPress={() => {
                setInput('');
                setQ('');
              }}
              hitSlop={8}
              accessibilityLabel="امسح"
              style={styles.clr}>
              <Icon name="x" size={14} color={SD.ink} strokeWidth={2} />
            </Pressable>
          ) : null}
        </View>

        <FlatList
          data={[...PROMOTE_SORTS.map(([k]) => k as string), 'min10']}
          horizontal
          inverted
          showsHorizontalScrollIndicator={false}
          keyExtractor={(k) => k}
          contentContainerStyle={styles.hrow}
          renderItem={({ item }) =>
            item === 'min10' ? (
              <Chip dark small label="عمولة 10%+" on={min10} onPress={pick(() => setMin10((v) => !v))} />
            ) : (
              <Chip
                dark
                small
                label={PROMOTE_SORTS.find(([k]) => k === item)?.[1] ?? ''}
                icon={item === 'rate' ? 'sort' : undefined}
                on={sort === item}
                onPress={pick(() => setSort(item as PromoteSort))}
              />
            )
          }
        />
        <FlatList
          data={catItems}
          horizontal
          inverted
          showsHorizontalScrollIndicator={false}
          keyExtractor={(c) => c.id ?? 'all'}
          contentContainerStyle={[styles.hrow, styles.hrowLast]}
          renderItem={({ item }) => (
            <Chip dark small label={item.nameAr} on={item.id === cat} onPress={pick(() => setCat(item.id))} />
          )}
        />
      </View>

      <FlatList
        ref={list}
        data={items}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={header}
        renderItem={({ item, index }) => (
          <PromoteCard
            product={item}
            hot={index === 0 ? TOP[sort] : null}
            onOpen={openProduct}
            onGenerate={generate}
            onShare={share}
          />
        )}
        ListEmptyComponent={
          products.isLoading ? (
            <View style={styles.empty}>
              <ActivityIndicator color={SD.muted} />
            </View>
          ) : (
            <View style={styles.empty}>
              <View style={styles.emptyIc}>
                <Icon name="search" size={34} color={SD.accent} />
              </View>
              <Text style={styles.emptyTitle}>
                {products.isError ? 'مش قادرين نحمّل المنتجات' : 'مفيش منتجات بالشكل ده'}
              </Text>
              <Text style={styles.emptyText}>
                {products.isError ? 'اسحب لتحت عشان تحاول تاني.' : 'جرّب كلمة تانية أو شيل الفلتر.'}
              </Text>
            </View>
          )
        }
        ListFooterComponent={
          <DashedBox color={SD.borderStrong} radius={14} strokeWidth={1} style={styles.footNote}>
            <Text style={styles.footText}>
              النسبة هي نصيبك من سعر المنتج، بعد خصم العميل ونصيب بياعين. العميل بياخد خصم لما يطلب من لينكك.
            </Text>
          </DashedBox>
        }
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={SD.muted} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SD.bg,
  },
  apTop: {
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
    backgroundColor: SD.bg,
  },
  sh: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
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
  search: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    height: 44,
    marginHorizontal: 16,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: SD.surface,
  },
  input: {
    flex: 1,
    padding: 0,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: SD.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  clr: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SD.border,
  },
  hrow: {
    gap: 8,
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  hrowLast: {
    paddingBottom: 10,
  },
  listContent: {
    paddingBottom: 20,
  },
  cntRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  cntText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: SD.muted,
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  empty: {
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  emptyIc: {
    width: 72,
    height: 72,
    marginBottom: 12,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SD.violetSoft,
  },
  emptyTitle: {
    marginBottom: 4,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: SD.ink,
  },
  emptyText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 22,
    color: SD.muted,
    textAlign: 'center',
  },
  footNote: {
    marginTop: 24,
    marginHorizontal: 16,
    padding: 12,
  },
  footText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 18,
    color: SD.muted,
    textAlign: 'center',
  },
});
