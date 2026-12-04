import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useCartCount } from '@/store/cart';
import { useModeStore } from '@/store/mode';
import { colors, fonts, sellerColors } from '@/theme';

type Tab = { label: string; icon: IconName };

/** Route name → prototype nav item (js/mobile/app.js navBar / sellerNav). */
const SHOP_TABS: Record<string, Tab> = {
  index: { label: 'الرئيسية', icon: 'home' },
  categories: { label: 'الأقسام', icon: 'grid' },
  cart: { label: 'السلة', icon: 'cart' },
  orders: { label: 'طلباتي', icon: 'pkg' },
  account: { label: 'حسابي', icon: 'user' },
};

const SELL_TABS: Record<string, Tab> = {
  dashboard: { label: 'لوحتي', icon: 'dash' },
  promote: { label: 'منتجات للتسويق', icon: 'bag2' },
  links: { label: 'لينكاتي', icon: 'link' },
  earnings: { label: 'أرباحي', icon: 'wallet' },
  'seller-account': { label: 'حسابي', icon: 'user' },
};

/** Hidden routes that keep their parent tab highlighted (prototype `sellerNav('sacc')`). */
const PARENT_TAB: Record<string, string> = {
  membership: 'seller-account',
  packages: 'seller-account',
  withdraw: 'earnings',
  sales: 'dashboard',
};

/** Full-screen flows with their own footer (prototype screens without `sellerNav`). */
const NO_BAR = new Set(['withdraw', 'membership-checkout', 'membership-success']);

const THEMES = {
  shop: {
    bar: colors.surface200,
    border: colors.border,
    on: colors.accentText,
    off: colors.inkMuted,
    onFill: colors.violetSoft,
    indicator: colors.violet,
    shadow: { shadowColor: colors.navy, shadowOpacity: 0.05 },
  },
  sell: {
    bar: sellerColors.tabBar,
    border: sellerColors.border,
    on: '#FFB04D',
    off: '#A7AACB',
    onFill: 'rgba(255,138,0,0.18)',
    indicator: colors.orange,
    shadow: { shadowColor: '#000000', shadowOpacity: 0.4 },
  },
} as const;

export function BottomTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const cartCount = useCartCount();
  const mode = useModeStore((s) => s.mode);
  const tabs = mode === 'sell' ? SELL_TABS : SHOP_TABS;
  const theme = THEMES[mode];
  const active = state.routes[state.index].name;
  if (NO_BAR.has(active)) return null;

  return (
    <View
      style={[
        styles.bar,
        theme.shadow,
        { backgroundColor: theme.bar, borderTopColor: theme.border, paddingBottom: Math.max(insets.bottom, 10) },
      ]}>
      {state.routes.map((route, index) => {
        const tab = tabs[route.name];
        if (!tab) return null;
        const focused = state.index === index || PARENT_TAB[active] === route.name;
        const tint = focused ? theme.on : theme.off;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (route.name !== active && !event.defaultPrevented) {
            void Haptics.selectionAsync();
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            style={styles.item}>
            {focused ? <View style={[styles.indicator, { backgroundColor: theme.indicator }]} /> : null}
            <View>
              <Icon name={tab.icon} color={tint} fill={focused ? theme.onFill : 'none'} />
              {route.name === 'cart' && cartCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{cartCount}</Text>
                </View>
              ) : null}
            </View>
            <Text
              style={[styles.label, { color: tint, fontFamily: focused ? fonts.bold : fonts.medium }]}
              numberOfLines={2}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row-reverse',
    borderTopWidth: StyleSheet.hairlineWidth,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
  item: {
    flex: 1,
    minHeight: 62,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 2,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    width: 28,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -12,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 999,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.inkOnOrange,
    fontFamily: fonts.latinBold,
    fontSize: 10,
    lineHeight: 18,
  },
});
