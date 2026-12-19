import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';

import { clearSellerProfile, loadSellerProfile } from '@/features/seller/api';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';

type SessionState = {
  /** undefined = still reading the saved session. */
  session: Session | null | undefined;
};

export const useSessionStore = create<SessionState>(() => ({ session: undefined }));

let started = false;

/** Call once from the root layout: reads the saved session and follows sign-in/out. */
export function startSessionListener() {
  if (started) return;
  started = true;

  void supabase.auth.getSession().then(({ data }) => {
    useSessionStore.setState({ session: data.session });
    // The affiliate profile belongs to the account: load it from the server, or drop a saved one.
    if (data.session) void loadSellerProfile();
    else clearSellerProfile();
  });

  supabase.auth.onAuthStateChange((event, session) => {
    const before = useSessionStore.getState().session?.user.id;
    useSessionStore.setState({ session });
    if (event === 'SIGNED_OUT' || (before && before !== session?.user.id)) {
      // Another account: drop everything cached for the previous one.
      queryClient.removeQueries({ queryKey: ['me'] });
      clearSellerProfile();
    }
    if (session && (event === 'SIGNED_IN' || before !== session.user.id)) void loadSellerProfile();
  });
}

export function useSession() {
  return useSessionStore((s) => s.session);
}

export function useUserId() {
  return useSessionStore((s) => s.session?.user.id ?? null);
}
