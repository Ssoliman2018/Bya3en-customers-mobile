import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** A link the seller generated in مولّد اللينكات (kept on the device until links have a backend). */
export type GeneratedLink = {
  code: string;
  productId: string;
  productName: string;
  imageUrl: string | null;
  camp: string;
  createdAt: string;
};

type SellerLinksState = {
  links: GeneratedLink[];
  add: (link: GeneratedLink) => void;
};

export const useSellerLinksStore = create<SellerLinksState>()(
  persist(
    (set) => ({
      links: [],
      add: (link) => set((s) => ({ links: [link, ...s.links.filter((l) => l.code !== link.code)].slice(0, 200) })),
    }),
    {
      name: 'bayya3een-seller-links',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
