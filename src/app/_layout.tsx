import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { startSessionListener } from '@/features/account/session';
import { queryClient } from '@/lib/queryClient';
import { fontAssets } from '@/theme';

void SplashScreen.preventAutoHideAsync();
startSessionListener();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);

  useEffect(() => {
    if (fontsLoaded || fontError) void SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="product/[id]" />
        <Stack.Screen name="seller/onboarding" options={{ animation: 'fade_from_bottom' }} />
        <Stack.Screen name="auth/sign-in" />
        <Stack.Screen name="auth/sign-up" />
        <Stack.Screen name="auth/verify" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="addresses/index" />
        <Stack.Screen name="addresses/edit" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="order/[id]" />
        <Stack.Screen name="return/[orderId]" />
      </Stack>
    </QueryClientProvider>
  );
}
