import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Chip } from '@/components/ui/Chip';
import { Switch } from '@/components/ui/Switch';
import { type CatalogFilters, emptyFilters, PRICE_RANGES, type QuickFilter, samePrice } from '@/store/catalog';
import { colors, fonts } from '@/theme';

import { type CatalogCategory, type CatalogQuery, useCatalogBrands, useCatalogProducts } from './api';

type Props = {
  visible: boolean;
  query: CatalogQuery;
  categories: CatalogCategory[];
  onApply: (filters: CatalogFilters) => void;
  onClose: () => void;
};

const TOGGLES: { key: QuickFilter; label: string }[] = [
  { key: 'free', label: 'توصيل مجاني' },
  { key: 'fast', label: 'يوصل بكرة' },
  { key: 'disc', label: 'عليه خصم بس' },
  { key: 'r4', label: 'تقييم 4.5 وأعلى' },
];

export function FilterSheet({ visible, query, categories, onApply, onClose }: Props) {
  const [draft, setDraft] = useState<CatalogFilters>(query.filters);
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setDraft(query.filters);
  }

  const brands = useCatalogBrands(query.cat);
  const preview = useCatalogProducts({ ...query, filters: draft }, categories);
  const count = preview.data?.length ?? 0;

  const toggleBrand = (b: string) => {
    Haptics.selectionAsync();
    setDraft((d) => ({
      ...d,
      brands: d.brands.includes(b) ? d.brands.filter((x) => x !== b) : [...d.brands, b],
    }));
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="الفلاتر"
      headerAction={{ label: 'امسح الكل', onPress: () => setDraft(emptyFilters()) }}
      footer={
        <Pressable
          accessibilityRole="button"
          onPress={() => onApply(draft)}
          style={({ pressed }) => [styles.apply, pressed && styles.applyPressed]}>
          <Text style={styles.applyText}>
            اعرض <Text style={styles.applyNum}>{preview.isFetching && !preview.data ? '…' : count}</Text> منتج
          </Text>
        </Pressable>
      }>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.grp}>
          <Text style={styles.h4}>السعر</Text>
          <View style={styles.range}>
            {PRICE_RANGES.map(({ label, range }) => (
              <Chip
                key={label}
                label={label}
                on={samePrice(draft.price, range)}
                onPress={() => {
                  Haptics.selectionAsync();
                  setDraft((d) => ({ ...d, price: range }));
                }}
              />
            ))}
          </View>
        </View>

        {brands.data?.length ? (
          <View style={styles.grp}>
            <Text style={styles.h4}>الماركة</Text>
            <View style={styles.range}>
              {brands.data.map((b) => (
                <Chip key={b} label={b} latin on={draft.brands.includes(b)} onPress={() => toggleBrand(b)} />
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.grp}>
          <Text style={styles.h4}>التوصيل والعروض</Text>
          {TOGGLES.map(({ key, label }) => (
            <Pressable
              key={key}
              accessibilityRole="switch"
              accessibilityState={{ checked: draft[key] }}
              onPress={() => {
                Haptics.selectionAsync();
                setDraft((d) => ({ ...d, [key]: !d[key] }));
              }}
              style={styles.toggle}>
              <Text style={styles.toggleText}>{label}</Text>
              <Switch on={draft[key]} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  grp: {
    marginBottom: 18,
  },
  h4: {
    marginBottom: 8,
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  range: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  toggle: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  toggleText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    writingDirection: 'rtl',
  },
  apply: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.violet,
    boxShadow: '0 8px 24px rgba(122,0,255,0.28)',
  },
  applyPressed: {
    backgroundColor: colors.violetStrong,
  },
  applyText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 24,
    color: '#FFFFFF',
    writingDirection: 'rtl',
  },
  applyNum: {
    fontFamily: fonts.latinBold,
  },
});
