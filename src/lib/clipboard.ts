import { requireOptionalNativeModule } from 'expo';
import { Share } from 'react-native';

type ClipboardModule = { setStringAsync: (text: string, options: object) => Promise<boolean> };

/**
 * `expo-clipboard` needs a native rebuild; until the dev client includes it, fall back to the
 * share sheet (which offers "Copy") instead of crashing on import.
 */
const native = requireOptionalNativeModule<ClipboardModule>('ExpoClipboard');

/** Resolves `true` when copied directly, `false` when the share sheet was shown instead. */
export async function copyText(text: string) {
  if (native) {
    await native.setStringAsync(text, {});
    return true;
  }
  await Share.share({ message: text });
  return false;
}
