import { Tabs } from 'expo-router/js-tabs';

import { BottomTabBar } from '@/components/navigation/BottomTabBar';

/** One navigator for both modes; `BottomTabBar` shows the shop or seller set based on `useModeStore`. */
export default function TabsLayout() {
  return (
    <Tabs backBehavior="history" screenOptions={{ headerShown: false }} tabBar={(props) => <BottomTabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="cart" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="account" />
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="promote" />
      <Tabs.Screen name="links" />
      <Tabs.Screen name="earnings" />
      <Tabs.Screen name="seller-account" />
      <Tabs.Screen name="link-generator" />
      <Tabs.Screen name="membership" />
      <Tabs.Screen name="packages" />
      <Tabs.Screen name="membership-expired" />
      <Tabs.Screen name="withdraw" />
      <Tabs.Screen name="sales" />
      <Tabs.Screen name="membership-checkout" />
      <Tabs.Screen name="membership-success" />
    </Tabs>
  );
}
