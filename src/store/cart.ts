import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type CartItem = {
  productId: string;
  nameAr: string;
  /** Price shown when it was added; the checkout always asks the server again. */
  priceEgp: number;
  qty: number;
  imageUrl?: string | null;
  /** Chosen colour / size, e.g. "أوليف · 256 جيجا"; each combination is its own line. */
  options?: string;
  /** Positions in the product's colors / sizes lists, sent to the server. */
  colorIndex?: number | null;
  sizeIndex?: number | null;
};

/** One line per product + colour + size. */
export function lineKey(i: Pick<CartItem, 'productId' | 'colorIndex' | 'sizeIndex' | 'options'>) {
  const picked = i.colorIndex != null || i.sizeIndex != null;
  return `${i.productId}:${i.colorIndex ?? '-'}:${i.sizeIndex ?? '-'}:${picked ? '' : (i.options ?? '')}`;
}

export const MAX_LINE_QTY = 20;

type CartState = {
  items: CartItem[];
  add: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item, qty = 1) =>
        set((s) => {
          const key = lineKey(item);
          if (s.items.some((i) => lineKey(i) === key)) {
            return {
              items: s.items.map((i) => (lineKey(i) === key ? { ...i, qty: Math.min(MAX_LINE_QTY, i.qty + qty) } : i)),
            };
          }
          return {
            items: [...s.items, { ...item, qty: Math.min(MAX_LINE_QTY, qty) }],
          };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => lineKey(i) !== key)
              : s.items.map((i) => (lineKey(i) === key ? { ...i, qty: Math.min(MAX_LINE_QTY, qty) } : i)),
        })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => lineKey(i) !== key) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'bayya3een-cart',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export const useCartCount = () => useCartStore((s) => s.items.reduce((sum, i) => sum + i.qty, 0));
