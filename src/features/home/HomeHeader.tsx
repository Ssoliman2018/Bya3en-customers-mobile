import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { enterSellMode } from '@/features/seller/api';
import { useModeStore } from '@/store/mode';
import { colors, fonts } from '@/theme';

const logo = require('@/assets/images/logo.png');

export function HomeHeader({ onSearch }: { onSearch?: (q: string) => void }) {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const mode = useModeStore((s) => s.mode);
  const setMode = useModeStore((s) => s.setMode);
  const sell = mode === 'sell';

  const pickMode = (next: 'shop' | 'sell') => {
    if (next === mode) return;
    Haptics.selectionAsync();
    if (next === 'sell') void enterSellMode();
    else setMode(next);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View pointerEvents="none" style={styles.glowViolet} />
      <View pointerEvents="none" style={styles.glowOrange} />

      <View style={styles.row}>
        <View style={styles.brand}>
          <View style={styles.logoWrap}>
            <Image source={logo} style={styles.logo} contentFit="contain" accessibilityLabel="شعار بياعين" />
          </View>
          <View>
            <Text style={styles.brandAr}>بياعين</Text>
            <Text style={styles.brandEn}>Bayya3een</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <View style={styles.mode} accessibilityRole="tablist" accessibilityLabel="وضع التطبيق">
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: !sell }}
              onPress={() => pickMode('shop')}
              style={[styles.modeBtn, !sell && styles.modeBtnOn]}>
              <Text style={[styles.modeText, !sell && styles.modeTextOn]}>تسوّق</Text>
            </Pressable>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: sell }}
              onPress={() => pickMode('sell')}
              style={[styles.modeBtn, sell && styles.modeBtnSell]}>
              <Text style={[styles.modeText, sell && styles.modeTextSell]}>بيع</Text>
            </Pressable>
          </View>

          <Pressable accessibilityRole="button" accessibilityLabel="الإشعارات" style={styles.iconBtn} hitSlop={4}>
            <Icon name="bell" size={24} color="#FFFFFF" />
            <View style={styles.dot} />
          </Pressable>
        </View>
      </View>

      <Pressable accessibilityRole="button" style={styles.loc}>
        <Icon name="pin" size={16} color="#C9CBE3" />
        <Text style={styles.locText}>
          التوصيل لـ <Text style={styles.locStrong}>مدينة نصر، القاهرة</Text>
        </Text>
        <Icon name="down" size={16} color="#C9CBE3" />
      </Pressable>

      <View style={styles.search} accessibilityRole="search">
        <Icon name="search" size={22} color={colors.inkMuted} />
        <TextInput
          style={styles.input}
          placeholder={sell ? 'دوّر على منتج تسوّق له…' : 'دوّر على موبايلات، حلل، عبايات…'}
          placeholderTextColor={colors.inkMuted}
          accessibilityLabel="بحث"
          returnKeyType="search"
          autoCorrect={false}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => {
            const q = search.trim();
            if (!q) return;
            setSearch('');
            onSearch?.(q);
          }}
        />
        <Pressable accessibilityRole="button" accessibilityLabel="بحث بالصورة" style={styles.cam}>
          <Icon name="camera" size={18} color={colors.accentText} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingBottom: 84,
    overflow: 'hidden',
  },
  glowViolet: {
    position: 'absolute',
    width: 320,
    height: 320,
    top: -150,
    left: -90,
    borderRadius: 160,
    backgroundImage: 'radial-gradient(circle, rgba(122,0,255,0.75) 0%, rgba(122,0,255,0) 65%)',
  },
  glowOrange: {
    position: 'absolute',
    width: 240,
    height: 240,
    top: -40,
    right: -130,
    borderRadius: 120,
    backgroundImage: 'radial-gradient(circle, rgba(255,138,0,0.38) 0%, rgba(255,138,0,0) 65%)',
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  logoWrap: {
    borderRadius: 11,
    boxShadow: '0 0 18px rgba(122,0,255,0.6)',
  },
  logo: {
    width: 40,
    height: 39,
    borderRadius: 11,
  },
  brandAr: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 26,
    color: '#FFFFFF',
    textAlign: 'right',
  },
  brandEn: {
    fontFamily: fonts.latinBoldItalic,
    fontSize: 11,
    lineHeight: 14,
    color: '#A7AACB',
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  mode: {
    flexDirection: 'row-reverse',
    padding: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  modeBtn: {
    minHeight: 34,
    paddingHorizontal: 14,
    borderRadius: 999,
    justifyContent: 'center',
  },
  modeBtnOn: { backgroundColor: '#FFFFFF' },
  modeBtnSell: { backgroundColor: colors.orange },
  modeText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: '#C9CBE3',
  },
  modeTextOn: { color: colors.ink },
  modeTextSell: { color: colors.inkOnOrange },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 6,
    left: 7,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.orange,
    borderWidth: 2,
    borderColor: colors.navy,
  },
  loc: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    marginVertical: 8,
  },
  locText: {
    fontFamily: fonts.medium,
    fontSize: 13.5,
    lineHeight: 20,
    color: '#C9CBE3',
    writingDirection: 'rtl',
  },
  locStrong: {
    fontFamily: fonts.bold,
    color: '#FFFFFF',
  },
  search: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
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
    paddingVertical: 0,
  },
  cam: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.violetSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
