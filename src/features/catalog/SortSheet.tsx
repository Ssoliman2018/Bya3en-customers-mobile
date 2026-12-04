import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { type CatalogSort, SORTS } from '@/store/catalog';
import { colors, fonts } from '@/theme';

type Props = {
  visible: boolean;
  value: CatalogSort;
  sell: boolean;
  onSelect: (sort: CatalogSort) => void;
  onClose: () => void;
};

export function SortSheet({ visible, value, sell, onSelect, onClose }: Props) {
  const options = SORTS.filter((s) => s.key !== 'comm' || sell);

  return (
    <BottomSheet visible={visible} onClose={onClose} title="رتّب حسب">
      {options.map(({ key, label }) => {
        const on = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => {
              Haptics.selectionAsync();
              onSelect(key);
            }}
            style={({ pressed }) => [styles.opt, pressed && styles.pressed]}>
            <Text style={[styles.label, key === 'comm' && styles.earn]}>{label}</Text>
            <View style={[styles.radio, on && styles.radioOn]} />
          </Pressable>
        );
      })}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  opt: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: {
    backgroundColor: colors.surface100,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 24,
    color: colors.ink,
    writingDirection: 'rtl',
  },
  earn: {
    color: colors.earnText,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.borderStrong,
  },
  radioOn: {
    borderWidth: 6,
    borderColor: colors.violet,
  },
});
