import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Review-only expiry scenarios from the prototype's "اختبار الانتهاء" card. */
export type MembershipTest = 'soon' | 'grace' | 'exp' | null;
type Tier = 1 | 2 | 3;

/** A simulated checkout (prototype `subscribe` / `renew` / `upgrade`), newest first. ISO dates. */
export type MembershipCharge = {
  id: string;
  kind: 'new' | 'renewal' | 'upgrade';
  tier: Tier;
  amount: number;
  method: string;
  date: string;
  what: string;
};

type MembershipState = {
  autoRenew: boolean;
  test: MembershipTest;
  /** Package tier the membership switches to at the next renewal (downgrades only). */
  scheduled: Tier | null;
  /** Overrides of the seeded Pro subscription once the seller pays in the prototype. */
  tier: Tier | null;
  period: { start: string; end: string } | null;
  charges: MembershipCharge[];
  setAutoRenew: (on: boolean) => void;
  setTest: (test: MembershipTest) => void;
  setScheduled: (tier: Tier | null) => void;
  applyCharge: (charge: MembershipCharge, tier: Tier, period: { start: string; end: string }) => void;
  reset: () => void;
};

export const useMembershipStore = create<MembershipState>()(
  persist(
    (set) => ({
      autoRenew: true,
      test: null,
      scheduled: null,
      tier: null,
      period: null,
      charges: [],
      setAutoRenew: (autoRenew) => set({ autoRenew }),
      setTest: (test) => set({ test }),
      setScheduled: (scheduled) => set({ scheduled }),
      applyCharge: (charge, tier, period) =>
        set((s) => ({ tier, period, test: null, scheduled: null, charges: [charge, ...s.charges].slice(0, 20) })),
      reset: () => set({ test: null, scheduled: null, tier: null, period: null, charges: [] }),
    }),
    {
      name: 'bayya3een-membership',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ autoRenew, test, scheduled, tier, period, charges }) => ({
        autoRenew,
        test,
        scheduled,
        tier,
        period,
        charges,
      }),
    },
  ),
);
