import { Image } from 'expo-image';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { type RecentProduct, useRecentStore } from '@/store/recent';
import { colors, fonts, formatNumber } from '@/theme';

import { SectionHeader } from './SectionHeader';

type Props = {
  onPressProduct?: (product: RecentProduct) => void;
};

export function RecentlyViewed({ onPressProduct }: Props) {
  const items = useRecentStore((s) => s.items);
  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.headPad}>
        <SectionHeader title="شفتها مؤخراً" />
      </View>
      <FlatList
        data={items}
        keyExtractor={(p) => p.productId}
        horizontal
        inverted
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.track}
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.nameAr}، ${formatNumber(item.priceEgp)} جنيه`}
            onPress={() => onPressProduct?.(item)}
            style={({ pressed }) => [styles.rc, pressed && styles.pressed]}>
            <View style={styles.imShadow}>
              <View style={styles.im}>
                {item.imageUrl ? (
                  <Image source={{ uri: item.imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" />
                ) : null}
              </View>
            </View>
            <Text style={styles.pr}>
              {formatNumber(item.priceEgp)} <Text style={styles.unit}>EGP</Text>
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

function Separator() {
  return <View style={{ width: 12 }} />;
}

const styles = StyleSheet.create({
  section: {
    marginTop: 24,
  },
  headPad: {
    paddingHorizontal: 16,
  },
  track: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
  },
  rc: {
    width: 96,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  imShadow: {
    width: 96,
    height: 96,
    borderRadius: 14,
    boxShadow: '0 1px 2px rgba(11,15,46,0.06), 0 6px 20px rgba(11,15,46,0.06)',
  },
  im: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.surface300,
  },
  pr: {
    marginTop: 4,
    fontFamily: fonts.latinBold,
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'ltr',
  },
  unit: {
    fontFamily: fonts.latinSemibold,
    fontSize: 10,
    color: colors.inkMuted,
  },
});
