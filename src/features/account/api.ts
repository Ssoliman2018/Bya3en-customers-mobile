import { useMutation, useQuery } from '@tanstack/react-query';

import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';

import { useUserId } from './session';

/* ── auth ─────────────────────────────────────────────────────────────── */

/** Sign-up sends a 6-digit code to the email; the account works after verifyEmail(). */
export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email: email.trim().toLowerCase(), password });
  if (error) throw error;
  // Email already registered: Supabase hides it and returns a user without identities.
  if (data.user && (data.user.identities?.length ?? 0) === 0) {
    throw { message: 'user_already_exists' };
  }
  return { needsCode: !data.session };
}

export async function verifyEmail(email: string, token: string) {
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token: token.trim(),
    type: 'signup',
  });
  if (error) throw error;
}

export async function resendCode(email: string) {
  const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim().toLowerCase() });
  if (error) throw error;
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) throw error;
}

export async function signOut() {
  await supabase.auth.signOut();
}

/* ── profile ──────────────────────────────────────────────────────────── */

export type Profile = { id: string; full_name: string; phone: string };

export function useProfile() {
  const uid = useUserId();
  return useQuery({
    queryKey: ['me', 'profile', uid],
    enabled: !!uid,
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await supabase
        .from('customers')
        .select('id, full_name, phone')
        .eq('id', uid!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export const PHONE_RE = /^01[0125][0-9]{8}$/;

export function normalizePhone(value: string) {
  return value.replace(/[\s-]/g, '').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function useSaveProfile() {
  const uid = useUserId();
  return useMutation({
    mutationFn: async (input: { fullName: string; phone: string; exists: boolean }) => {
      const row = { full_name: input.fullName.trim(), phone: normalizePhone(input.phone) };
      const { error } = input.exists
        ? await supabase.from('customers').update(row).eq('id', uid!)
        : await supabase.from('customers').insert({ id: uid!, ...row });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me', 'profile'] }),
  });
}

/* ── governorates ─────────────────────────────────────────────────────── */

export type Governorate = { id: string; name_ar: string; deliverable: boolean };

export function useGovernorates() {
  return useQuery({
    queryKey: ['governorates'],
    staleTime: 10 * 60_000,
    queryFn: async (): Promise<Governorate[]> => {
      const { data, error } = await supabase
        .from('governorates')
        .select('id, name_ar, shipping_base_egp')
        .order('sort_order');
      if (error) throw error;
      return (data ?? []).map((g) => ({
        id: g.id,
        name_ar: g.name_ar,
        deliverable: g.shipping_base_egp != null,
      }));
    },
  });
}

/* ── addresses ────────────────────────────────────────────────────────── */

export type Address = {
  id: string;
  label: string;
  recipient_name: string;
  phone: string;
  governorate_id: string;
  area: string;
  street: string;
  building: string;
  floor: string | null;
  apartment: string | null;
  landmark: string | null;
  is_default: boolean;
};

export type AddressInput = Omit<Address, 'id' | 'is_default'> & { is_default?: boolean };

const ADDRESS_COLS =
  'id, label, recipient_name, phone, governorate_id, area, street, building, floor, apartment, landmark, is_default';

export function useAddresses() {
  const uid = useUserId();
  return useQuery({
    queryKey: ['me', 'addresses', uid],
    enabled: !!uid,
    queryFn: async (): Promise<Address[]> => {
      const { data, error } = await supabase
        .from('addresses')
        .select(ADDRESS_COLS)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useSaveAddress() {
  const uid = useUserId();
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: AddressInput }) => {
      const clean = {
        ...input,
        phone: normalizePhone(input.phone),
        floor: input.floor?.trim() || null,
        apartment: input.apartment?.trim() || null,
        landmark: input.landmark?.trim() || null,
      };
      const { data, error } = id
        ? await supabase.from('addresses').update(clean).eq('id', id).select('id').single()
        : await supabase.from('addresses').insert({ ...clean, customer_id: uid! }).select('id').single();
      if (error) throw error;
      return data.id as string;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me', 'addresses'] }),
  });
}

export function useDeleteAddress() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('addresses').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me', 'addresses'] }),
  });
}

export function addressLine(a: Pick<Address, 'area' | 'street' | 'building' | 'floor' | 'apartment'>) {
  return [
    a.area,
    a.street,
    a.building && `عمارة ${a.building}`,
    a.floor && `دور ${a.floor}`,
    a.apartment && `شقة ${a.apartment}`,
  ]
    .filter(Boolean)
    .join('، ');
}
