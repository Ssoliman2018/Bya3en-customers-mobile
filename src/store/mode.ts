import { create } from 'zustand';

/** تسوق (shop) vs بيع (affiliate seller) — header toggle in the prototype. */
export type AppMode = 'shop' | 'sell';

type ModeState = {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
};

export const useModeStore = create<ModeState>((set) => ({
  mode: 'shop',
  setMode: (mode) => set({ mode }),
}));
