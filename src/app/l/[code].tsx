import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { supabase } from '@/lib/supabase';
import { useLinkClicksStore } from '@/store/linkClicks';
import { colors, fonts } from '@/theme';

type ClickResult = { valid: boolean; clickId?: string; productId: string; expiresAt?: string };

/**
 * A seller's link opened in the app (bayya3een://l/<code>, and the web link once universal links are set up):
 * record the click like the web store does, keep it for checkout, then show the product.
 */
export default function SellerLinkScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const visitor = useLinkClicksStore.getState().visitorId;
      const { data, error } = await supabase.rpc('record_link_click', { p_code: code, p_visitor: visitor });
      if (cancelled) return;
      if (error) {
        if (__DEV__) console.warn('[record_link_click]', error.message);
        router.replace('/');
        return;
      }
      const r = data as ClickResult;
      if (r.valid && r.clickId && r.expiresAt) {
        useLinkClicksStore.getState().add({ id: r.clickId, expiresAt: r.expiresAt });
      }
      router.replace(`/product/${r.productId}`);
    })();
    return () => {
      cancelled = true;
    };
  }, [code]);

  return (
    <View style={styles.screen}>
      <ActivityIndicator color={colors.violet} />
      <Text style={styles.text}>بنفتح المنتج…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
  },
  text: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.navy,
  },
});
