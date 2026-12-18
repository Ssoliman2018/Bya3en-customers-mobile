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
  payoutAccount: string;
};

const ERRORS: Record<string, string> = {
  phone_taken: 'الرقم ده متسجّل قبل كده كبيّاع.',
  invalid_phone: 'اكتب رقم مصري صحيح من 11 رقم.',
  invalid_name: 'اكتب اسمك بالكامل.',
  not_authenticated: 'سجّل دخولك الأول عشان تعمل حساب بيّاع.',
  already_affiliate: 'حسابك ده عنده حساب بيّاع بالفعل.',
  invalid_payout_method: 'اختار محفظة موبايل أو إنستاباي.',
  invalid_payout_account: 'اكتب رقم محفظة صحيح، أو عنوان إنستاباي زي name@instapay.',
};

type AffiliateMe = {
  code: string;
  name: string;
  phoneMasked: string;
  governorate: string | null;
  status: SellerProfile['status'];
  joinedAt: string;
  payoutMethod: PayoutMethod | null;
  payoutAccount: string | null;
  tier: 'starter' | 'pro' | 'elite';
};

/**
 * Loads the signed-in account's affiliate profile from the server (`affiliate_me`), or clears it when the
 * account has none. Called on sign-in, account switch and after registering.
 */
export async function loadSellerProfile(): Promise<SellerProfile | null> {
  const { data, error } = await supabase.rpc('affiliate_me');
  if (error) {
    if (__DEV__) console.warn('[affiliate_me]', error.message);
    return useSellerStore.getState().profile;
  }
  const me = data as AffiliateMe | null;
  if (!me) {
    useSellerStore.getState().clear();
    if (useModeStore.getState().mode === 'sell') useModeStore.getState().setMode('shop');
    return null;
  }
  const profile: SellerProfile = {
    code: me.code,
    name: me.name,
    phoneMasked: me.phoneMasked,
    governorate: me.governorate ?? '',
    payoutMethod: me.payoutMethod ?? 'vf',
    payoutAccount: me.payoutAccount,
    tier: me.tier,
    status: me.status,
    joinedAt: me.joinedAt,
  };
  useSellerStore.getState().setProfile(profile);
  return profile;
}

/** Signed out: the affiliate profile belongs to the account, so it goes too. */
export function clearSellerProfile() {
  useSellerStore.getState().clear();
  if (useModeStore.getState().mode === 'sell') useModeStore.getState().setMode('shop');
}

export class RegisterError extends Error {}

/** Creates a pending affiliate for the signed-in account via `register_affiliate`. */
export function useRegisterAffiliate() {
  return useMutation({
    mutationFn: async (input: RegisterInput): Promise<SellerProfile> => {
      const { error } = await supabase.rpc('register_affiliate', {
        p_name: input.name.trim(),
        p_phone: input.phone,
        p_governorate: input.governorate,
        p_payout_method: input.payoutMethod,
        p_payout_account: input.payoutAccount.trim(),
      });
      if (error) {
        if (__DEV__) console.warn('[register_affiliate]', error.message);
        throw new RegisterError(ERRORS[error.message] ?? 'حصلت مشكلة في التسجيل، جرّب تاني.');
      }
      const profile = await loadSellerProfile();
      if (!profile) throw new RegisterError('اتسجّلت، بس ما قدرناش نحمّل حسابك. افتح التطبيق تاني.');
      return profile;
    },
  });
}

/**
 * Header "بيع" toggle and the home seller teaser: registered sellers switch mode; others sign in first (an
 * affiliate belongs to an account), then see the onboarding.
 */
export async function enterSellMode() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    router.push({
      pathname: '/auth/sign-in',
      params: { next: '/seller/onboarding' },
    });
    return;
  }
  const profile = useSellerStore.getState().profile ?? (await loadSellerProfile());
  if (profile) {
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
