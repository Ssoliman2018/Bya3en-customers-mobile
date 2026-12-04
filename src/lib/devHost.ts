import Constants from 'expo-constants';
import { NativeModules } from 'react-native';

/**
 * On a physical device 127.0.0.1 is the phone itself, so local Supabase URLs
 * are rewritten to the Mac's LAN host that Metro is served from.
 */
export function resolveDevHost(): string | null {
  // Development builds don't always expose hostUri; the JS bundle URL always points at Metro.
  const sourceCode = NativeModules.SourceCode as
    | { scriptURL?: string; getConstants?: () => { scriptURL?: string } }
    | undefined;
  const scriptURL = sourceCode?.getConstants?.().scriptURL ?? sourceCode?.scriptURL;

  const candidates = [
    Constants.expoConfig?.hostUri,
    Constants.expoGoConfig?.debuggerHost,
    scriptURL?.replace(/^\w+:\/\//, ''),
  ];

  for (const candidate of candidates) {
    const host = candidate?.split(/[:/]/)[0]?.trim();
    if (host && host !== '127.0.0.1' && host !== 'localhost') return host;
  }
  return null;
}

export function rewriteLocalUrl(url?: string | null): string | null {
  if (!url) return null;
  const host = resolveDevHost();
  if (!host) return url;
  return url.replace(/:\/\/(127\.0\.0\.1|localhost)\b/g, `://${host}`);
}

export function getSupabaseUrl(): string {
  const configured =
    process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'http://127.0.0.1:54321';
  return rewriteLocalUrl(configured) ?? configured;
}

export function storagePublicUrl(path: string): string {
  const base = getSupabaseUrl().replace(/\/$/, '');
  return `${base}/storage/v1/object/public/${path.replace(/^\//, '')}`;
}
