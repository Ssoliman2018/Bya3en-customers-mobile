import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Random id per install (checkout imports this store, so it can't import checkout's helper). */
function randomId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/** A seller link opened on this phone: the server decides at checkout which one (if any) still counts. */
export type LinkClick = { id: string; expiresAt: string };

type LinkClicksState = {
  /** One random id per install, so reloads of the same link aren't counted twice. */
  visitorId: string;
  clicks: LinkClick[];
  add: (click: LinkClick) => void;
};

export const useLinkClicksStore = create<LinkClicksState>()(
  persist(
    (set) => ({
      visitorId: randomId(),
      clicks: [],
      add: (click) =>
        set((s) => {
          const now = Date.now();
          const kept = s.clicks.filter((c) => c.id !== click.id && Date.parse(c.expiresAt) > now);
          return { clicks: [click, ...kept].slice(0, 20) };
        }),
    }),
    {
      name: 'bayya3een-link-clicks',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** Click ids still inside the window, newest first, for quote_cart / place_order. */
export function activeClickIds(): string[] | null {
  const now = Date.now();
  const ids = useLinkClicksStore
    .getState()
    .clicks.filter((c) => Date.parse(c.expiresAt) > now)
    .map((c) => c.id);
  return ids.length ? ids : null;
}
