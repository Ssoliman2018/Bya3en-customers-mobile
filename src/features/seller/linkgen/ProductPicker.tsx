import { Image } from 'expo-image';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { useCatalogCategories } from '@/features/catalog/api';
import { fmt } from '@/features/seller/ledger';
import { usePromoteProducts } from '@/features/seller/promote/api';
import { SD } from '@/features/seller/ui';
import { commissionEgp } from '@/lib/productCard';
import { fonts } from '@/theme';
import type { ProductCardData } from '@/types/product';

type Props = {
  visible: boolean;
  selectedId: string | null;
  onClose: () => void;
  onPick: (p: ProductCardData) => void;
};

/** Prototype `pickSheet()`: every eligible product, highest earnings first. */
export function ProductPicker({ visible, selectedId, onClose, onPick }: Props) {
  const categories = useCatalogCategories();
  const products = usePromoteProducts({ q: '', cat: null, sort: 'earn', min10: false }, categories.data ?? []);

  return (
    <BottomSheet
      dark
      visible={visible}
      onClose={onClose}
      title="اختار منتج"
      headerAction={{ label: 'اقفل', onPress: onClose }}>
      {products.isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={SD.muted} />
        </View>
      ) : (
        <FlatList
          data={products.data ?? []}
          keyExtractor={(p) => p.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <Pressable
              onPress={() => onPick(item)}
              accessibilityRole="button"
              accessibilityState={{ selected: item.id === selectedId }}
              style={[styles.row, index === (products.data?.length ?? 0) - 1 && styles.last]}>
              <Image source={item.imageUrl} style={styles.im} contentFit="cover" />
              <View style={styles.tx}>
                <Text style={styles.nm} numberOfLines={1}>
                  {item.nameAr}
                </Text>
                <Text style={styles.mt}>
                  عمولة <Text style={styles.num}>{item.commissionRate}%</Text>
                </Text>
              </View>
              <Text style={styles.amt}>{fmt(commissionEgp(item))} EGP</Text>
            </Pressable>
          )}
        />
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  loading: {
    paddingVertical: 40,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  last: {
    borderBottomWidth: 0,
  },
  im: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  tx: {
    flex: 1,
    minWidth: 0,
  },
  nm: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
    textAlign: 'right',
  },
  mt: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: SD.muted,
    textAlign: 'right',
  },
  num: {
    fontFamily: fonts.latinMedium,
  },
  amt: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 18,
    color: SD.earn,
  },
});
