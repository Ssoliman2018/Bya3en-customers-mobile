import { create } from 'zustand';

import type { PaymentMethod } from '@/features/checkout/api';

/** Choices made during one checkout (not saved between app launches). */
type CheckoutState = {
  addressId: string | null;
  method: PaymentMethod | null;
  setAddress: (id: string | null) => void;
  setMethod: (m: PaymentMethod) => void;
};

export const useCheckoutStore = create<CheckoutState>((set) => ({
  addressId: null,
  method: null,
  setAddress: (addressId) => set({ addressId }),
  setMethod: (method) => set({ method }),
}));
