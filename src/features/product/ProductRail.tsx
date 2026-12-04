import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { ProductCard } from '@/components/product/ProductCard';
import { Icon } from '@/components/ui/Icon';
import { colors, fonts } from '@/theme';
import type { ProductCardData } from '@/types/product';

type Props = {
  title: string;
  products: ProductCardData[];
  onPressProduct: (p: ProductCardData) => void;
  onPressAll?: () => void;
};

/** `.sec` + `.hscroll` of 168-wide product cards ("منتجات مشابهة", "من نفس المتجر"). */
export function ProductRail({ title, products, onPressProduct, onPressAll }: Props) {
  if (!products.length) return null;
  return (
    <View style={styles.sec}>
      <View style={styles.head}>
        <Text style={styles.title}>{title}</Text>
        {onPressAll ? (
          <Pressable accessibilityRole="button" onPress={onPressAll} hitSlop={8} style={styles.all}>
            <Text style={styles.allText}>عرض الكل</Text>
            <Icon name="fwd" size={16} color={colors.accentText} />
          </Pressable>
        ) : null}
      </View>
      <FlatList
        data={products}
        horizontal
        inverted
        showsHorizontalScrollIndicator={false}
        keyExtractor={(p) => p.id}
        style={styles.list}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <ProductCard product={item} onPress={onPressProduct} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sec: {
    marginTop: 24,
  },
  head: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 28,
    color: colors.ink,
  },
  all: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 2,
    minHeight: 40,
  },
  allText: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.accentText,
  },
  list: {
    marginHorizontal: -16,
  },
  content: {
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  item: {
    width: 168,
  },
});
