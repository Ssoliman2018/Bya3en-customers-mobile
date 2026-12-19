import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type PayoutMethod = 'vf' | 'ip' | 'bank';

export const PAYOUT_METHODS: Record<PayoutMethod, { name: string; bg: string; logo: string }> = {
  vf: { name: 'محفظة موبايل', bg: '#E60000', logo: 'VF' },
  ip: { name: 'إنستاباي', bg: '#5B2C83', logo: 'IP' },
  bank: { name: 'تحويل بنكي', bg: '#0E3A5C', logo: 'BK' },
};

/** Methods a new affiliate can pick (same as merchants: mobile wallet or InstaPay). */
export const REGISTER_PAYOUT_METHODS: PayoutMethod[] = ['vf', 'ip'];

export const GOVERNORATES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'الشرقية', 'أسيوط'];

export type SellerProfile = {
  code: string;
  name: string;
  phoneMasked: string;
  governorate: string;
  payoutMethod: PayoutMethod;
  /** Masked payout account from the server (010 •••• 1234, ah•••@instapay). */
  payoutAccount?: string | null;
  /** Membership tier today: Starter is free, Pro and Elite are paid. */
  tier?: 'starter' | 'pro' | 'elite';
  /** Applicants start as pending until an admin approves them. */
  status: 'pending' | 'active' | 'suspended' | 'rejected';
  joinedAt: string;
};

type SellerState = {
  profile: SellerProfile | null;
  setProfile: (profile: SellerProfile) => void;
  updateProfile: (patch: Partial<SellerProfile>) => void;
  clear: () => void;
};

export const useSellerStore = create<SellerState>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (profile) => set({ profile }),
      updateProfile: (patch) => set((s) => (s.profile ? { profile: { ...s.profile, ...patch } } : s)),
      clear: () => set({ profile: null }),
    }),
    {
      name: 'bayya3een-seller',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
