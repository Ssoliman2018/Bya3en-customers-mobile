import { router } from 'expo-router';

/** Only in-app paths are accepted as a "go here afterwards" target. */
export function safeNext(next: string | string[] | undefined, fallback = '/account') {
  const value = Array.isArray(next) ? next[0] : next;
  return value && value.startsWith('/') && !value.startsWith('//') ? value : fallback;
}

export function goNext(next: string | string[] | undefined, fallback?: string) {
  router.replace(safeNext(next, fallback) as never);
}
