import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { ProductCard } from '@/components/product/ProductCard';
import { useModeStore } from '@/store/mode';

import type { ProductCardData } from './api';
import { SectionHeader } from './SectionHeader';

const COUNT = 8;

type Props = {
  products: ProductCardData[];
  onPressProduct?: (product: ProductCardData) => void;
  onPressAll?: () => void;
};

export function BestSellers({ products, onPressProduct, onPressAll }: Props) {
  const sell = useModeStore((s) => s.mode === 'sell');

  const shown = useMemo(() => {
    const list = sell
      ? [...products].sort((a, b) => b.priceEgp * b.commissionRate - a.priceEgp * a.commissionRate)
      : products;
    return list.slice(0, COUNT);
  }, [products, sell]);

  if (shown.length === 0) return null;

  const rows: ProductCardData[][] = [];
  for (let i = 0; i < shown.length; i += 2) rows.push(shown.slice(i, i + 2));

  return (
    <View style={styles.section}>
      <SectionHeader
        title={sell ? 'أعلى عمولة النهارده' : 'الأكثر مبيعاً'}
        actionLabel="عرض الكل"
        onAction={onPressAll}
      />
      <View style={styles.grid}>
        {rows.map((row) => (
          <View key={row[0].id} style={styles.row}>
            {row.map((p) => (
              <ProductCard key={p.id} product={p} onPress={onPressProduct} />
            ))}
            {row.length === 1 ? <View style={styles.spacer} /> : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  grid: {
    gap: 12,
  },
  row: {
    flexDirection: 'row-reverse',
    gap: 12,
  },
  spacer: {
    flex: 1,
  },
});
