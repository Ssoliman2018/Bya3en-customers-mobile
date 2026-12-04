import { create } from 'zustand';

export type CatalogSort = 'rel' | 'pop' | 'low' | 'high' | 'rate' | 'new' | 'comm';

export const SORTS: { key: CatalogSort; label: string }[] = [
  { key: 'rel', label: 'الأكثر صلة' },
  { key: 'pop', label: 'الأكثر مبيعاً' },
  { key: 'low', label: 'السعر: من الأقل للأعلى' },
  { key: 'high', label: 'السعر: من الأعلى للأقل' },
  { key: 'rate', label: 'الأعلى تقييماً' },
  { key: 'new', label: 'وصل حديثاً' },
  { key: 'comm', label: 'الأعلى عمولة' },
];

export type PriceRange = { min: number; max: number | null };

export const PRICE_RANGES: { label: string; range: PriceRange | null }[] = [
  { label: 'أي سعر', range: null },
  { label: 'أقل من 500', range: { min: 0, max: 500 } },
  { label: '500 – 2,000', range: { min: 500, max: 2000 } },
  { label: '2,000 – 10,000', range: { min: 2000, max: 10000 } },
  { label: 'أكتر من 10,000', range: { min: 10000, max: null } },
];

export type CatalogFilters = {
  free: boolean;
  fast: boolean;
  r4: boolean;
  disc: boolean;
  brands: string[];
  price: PriceRange | null;
};

export type QuickFilter = 'free' | 'fast' | 'disc' | 'r4';

export const emptyFilters = (): CatalogFilters => ({
  free: false,
  fast: false,
  r4: false,
  disc: false,
  brands: [],
  price: null,
});

export const activeFilterCount = (f: CatalogFilters) =>
  (f.free ? 1 : 0) + (f.fast ? 1 : 0) + (f.r4 ? 1 : 0) + (f.disc ? 1 : 0) + f.brands.length + (f.price ? 1 : 0);

export const samePrice = (a: PriceRange | null, b: PriceRange | null) =>
  a?.min === b?.min && a?.max === b?.max;

export type CatalogView = 'grid' | 'list';

/** merchantId null = Bayya3een's own store. */
export type CatalogStoreFilter = { merchantId: string | null; name: string };

type OpenOptions = {
  cat?: string | null;
  store?: CatalogStoreFilter | null;
  q?: string;
  sort?: CatalogSort;
  filters?: Partial<CatalogFilters>;
};

type CatalogState = {
  cat: string | null;
  store: CatalogStoreFilter | null;
  q: string;
  sort: CatalogSort;
  filters: CatalogFilters;
  view: CatalogView;
  favoritesOnly: boolean;
  /** Entry from home links: replaces the whole query like the prototype's `go('listing')`. */
  open: (opts?: OpenOptions) => void;
  setCat: (cat: string | null) => void;
  clearStore: () => void;
  setQ: (q: string) => void;
  setSort: (sort: CatalogSort) => void;
  setFilters: (filters: CatalogFilters) => void;
  toggleQuick: (key: QuickFilter) => void;
  resetFilters: () => void;
  setView: (view: CatalogView) => void;
  toggleFavoritesOnly: () => void;
};

export const useCatalogStore = create<CatalogState>((set) => ({
  cat: null,
  store: null,
  q: '',
  sort: 'rel',
  filters: emptyFilters(),
  view: 'grid',
  favoritesOnly: false,
  open: (opts = {}) =>
    set({
      cat: opts.cat ?? null,
      store: opts.store ?? null,
      q: opts.q ?? '',
      sort: opts.sort ?? 'rel',
      filters: { ...emptyFilters(), ...opts.filters },
      favoritesOnly: false,
    }),
  setCat: (cat) => set((s) => ({ cat, filters: { ...s.filters, brands: [] } })),
  clearStore: () => set({ store: null }),
  setQ: (q) => set({ q }),
  setSort: (sort) => set({ sort }),
  setFilters: (filters) => set({ filters }),
  toggleQuick: (key) => set((s) => ({ filters: { ...s.filters, [key]: !s.filters[key] } })),
  resetFilters: () => set({ filters: emptyFilters(), favoritesOnly: false }),
  setView: (view) => set({ view }),
  toggleFavoritesOnly: () => set((s) => ({ favoritesOnly: !s.favoritesOnly })),
}));
