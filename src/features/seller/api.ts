import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { useModeStore } from '@/store/mode';
import { type PayoutMethod, type SellerProfile, useSellerStore } from '@/store/seller';

export type RegisterInput = {
  name: string;
  phone: string;
  governorate: string;
  payoutMethod: PayoutMethod;
};

const ERRORS: Record<string, string> = {
  phone_taken: 'الرقم ده متسجّل قبل كده كبيّاع.',
  invalid_phone: 'اكتب رقم مصري صحيح من 11 رقم.',
  invalid_name: 'اكتب اسمك بالكامل.',
};

export class RegisterError extends Error {}

/** Creates a pending affiliate via `register_affiliate` (see the admin panel migrations). */
export function useRegisterAffiliate() {
  const setProfile = useSellerStore((s) => s.setProfile);

  return useMutation({
    mutationFn: async (input: RegisterInput): Promise<SellerProfile> => {
      const { data, error } = await supabase.rpc('register_affiliate', {
        p_name: input.name.trim(),
        p_phone: input.phone,
        p_governorate: input.governorate,
        p_payout_method: input.payoutMethod,
      });
      if (error) {
        if (__DEV__) console.warn('[register_affiliate]', error.message);
        throw new RegisterError(ERRORS[error.message] ?? 'حصلت مشكلة في التسجيل، جرّب تاني.');
      }
      const row = (Array.isArray(data) ? data[0] : data) as { code: string; status: SellerProfile['status'] };
      return {
        code: row.code,
        name: input.name.trim(),
        phoneMasked: `${input.phone.slice(0, 3)} •••• ${input.phone.slice(7)}`,
        governorate: input.governorate,
        payoutMethod: input.payoutMethod,
        status: row.status,
        joinedAt: new Date().toISOString(),
      };
    },
    onSuccess: setProfile,
  });
}

/** Header "بيع" toggle and the home seller teaser: registered sellers switch mode, others see onboarding. */
export function enterSellMode() {
  if (useSellerStore.getState().profile) {
    useModeStore.getState().setMode('sell');
    router.navigate('/dashboard');
  } else {
    router.push('/seller/onboarding');
  }
}

/** Seller header "تسوّق" toggle: back to the shopper tabs. */
export function exitSellMode() {
  useModeStore.getState().setMode('shop');
  router.navigate('/');
}
