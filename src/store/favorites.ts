import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type FavoritesState = {
  ids: string[];
  toggle: (productId: string) => void;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (productId) =>
        set((s) => ({
          ids: s.ids.includes(productId) ? s.ids.filter((id) => id !== productId) : [...s.ids, productId],
        })),
    }),
    {
      name: 'bayya3een-favorites',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export const useIsFavorite = (productId: string) =>
  useFavoritesStore((s) => s.ids.includes(productId));
