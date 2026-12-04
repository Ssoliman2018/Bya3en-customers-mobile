import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { PayoutMethod } from '@/store/seller';

export type WithdrawalRequest = { id: string; amount: number; method: PayoutMethod; createdAt: string };

type WithdrawalsState = {
  requests: WithdrawalRequest[];
  add: (r: WithdrawalRequest) => void;
};

/** Withdrawal requests submitted from this device; they stay "قيد المراجعة" until there's a payouts API. */
export const useWithdrawalsStore = create<WithdrawalsState>()(
  persist(
    (set) => ({
      requests: [],
      add: (r) => set((s) => ({ requests: [r, ...s.requests].slice(0, 50) })),
    }),
    {
      name: 'bayya3een-withdrawals',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ requests }) => ({ requests }),
    },
  ),
);
