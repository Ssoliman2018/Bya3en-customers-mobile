import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type RecentProduct = {
  productId: string;
  nameAr: string;
  priceEgp: number;
  imageUrl: string | null;
};

const MAX_RECENT = 8;

type RecentState = {
  items: RecentProduct[];
  record: (item: RecentProduct) => void;
  clear: () => void;
};

/** "شفتها مؤخراً" — newest first, de-duplicated, capped like the prototype. */
export const useRecentStore = create<RecentState>()(
  persist(
    (set) => ({
      items: [],
      record: (item) =>
        set((s) => ({
          items: [item, ...s.items.filter((i) => i.productId !== item.productId)].slice(0, MAX_RECENT),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'bayya3een-recent',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
