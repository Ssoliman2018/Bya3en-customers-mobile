import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type SellerNotif = 'newc' | 'avail' | 'wd' | 'hot' | 'weekly';
export type SellerChannel = 'push' | 'sms' | 'wa';
type Flag = 'hideBalances' | 'twofa';

type SellerSettingsState = {
  hideBalances: boolean;
  twofa: boolean;
  notif: Record<SellerNotif, boolean>;
  chan: Record<SellerChannel, boolean>;
  toggle: (key: Flag) => void;
  toggleNotif: (key: SellerNotif) => void;
  toggleChan: (key: SellerChannel) => void;
};

/** Seller-side preferences (prototype `SS.pf` / `SS.hide`); local only until there's a settings API. */
export const useSellerSettings = create<SellerSettingsState>()(
  persist(
    (set) => ({
      hideBalances: false,
      twofa: true,
      notif: { newc: true, avail: true, wd: true, hot: true, weekly: false },
      chan: { push: true, sms: false, wa: true },
      toggle: (key) => set((s) => ({ [key]: !s[key] })),
      toggleNotif: (key) => set((s) => ({ notif: { ...s.notif, [key]: !s.notif[key] } })),
      toggleChan: (key) => set((s) => ({ chan: { ...s.chan, [key]: !s.chan[key] } })),
    }),
    {
      name: 'bayya3een-seller-settings',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hideBalances, twofa, notif, chan }) => ({ hideBalances, twofa, notif, chan }),
    },
  ),
);
