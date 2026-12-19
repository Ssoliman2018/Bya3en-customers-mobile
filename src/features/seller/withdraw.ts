import { useMutation, useQuery } from '@tanstack/react-query';
import { loadSellerProfile } from '@/features/seller/api';
import { type Withdrawal, useBalance, useSellerKey } from '@/features/seller/ledger';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';
import type { PayoutMethod, SellerProfile } from '@/store/seller';

export const PAYOUT_HINT: Record<PayoutMethod, string> = {
  vf: 'خلال 24 ساعة من الموافقة',
  ip: 'خلال 24 ساعة من الموافقة',
  bank: 'من 2 لـ 3 أيام عمل',
};

/** The one account money goes to (masked by the server); the other methods show as not added. */
export function payoutAccounts(profile: SellerProfile | null): Record<PayoutMethod, string> {
  const none = 'مش متضاف';
  const out: Record<PayoutMethod, string> = { vf: none, ip: none, bank: none };
  if (profile?.payoutAccount) out[profile.payoutMethod] = profile.payoutAccount;
  return out;
}

type WithdrawalRow = {
  id: string;
  code: string;
  amount: number | string;
  method: string;
  account: string | null;
  status: 'pending' | 'withdrawn' | 'cancelled';
  reference: string | null;
  reason: string | null;
  requestedAt: string;
  paidAt: string | null;
};

export function useWithdrawals() {
  const code = useSellerKey();
  const balance = useBalance();
  const list = useQuery({
    queryKey: ['seller', code, 'withdrawals'],
    enabled: !!code,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('my_affiliate_withdrawals');
      if (error) throw error;
      return data as WithdrawalRow[];
    },
  });
  {
    const history: Withdrawal[] = (list.data ?? []).map((w) => ({
      id: w.code,
      uuid: w.id,
      amount: Number(w.amount),
      method: w.method === 'ip' ? 'ip' : w.method === 'bank' ? 'bank' : 'vf',
      account: w.account,
      status: w.status,
      date: new Date(w.requestedAt),
      paid: w.paidAt ? new Date(w.paidAt) : null,
      reason: w.reason,
      reference: w.reference,
    }));
    const b = balance.data;
    return {
      ready: !!b && !!list.data,
      isError: balance.isError || list.isError,
      /** What can be asked for now. */
      available: Math.max(0, b?.balance ?? 0),
      /** Below zero after a late return; the next commissions cover it. */
      owed: Math.max(0, -(b?.balance ?? 0)),
      reqPending: b?.requested ?? 0,
      minWithdraw: b?.minWithdraw ?? 200,
      pending: history.find((w) => w.status === 'pending') ?? null,
      history,
      refetch: () => Promise.all([balance.refetch(), list.refetch()]),
    };
  }
}

const WITHDRAW_ERRORS: Record<string, string> = {
  affiliate_not_active: 'حسابك لسه بيتراجع أو متوقف، فمش هتقدر تسحب دلوقتي.',
  no_payout_account: 'ضيف رقم محفظة أو حساب إنستاباي من حسابي الأول.',
  withdrawal_pending: 'عندك طلب سحب لسه بيتراجع. استنى لما يتقفل أو الغيه.',
  below_minimum: 'المبلغ أقل من الحد الأدنى للسحب.',
  insufficient_balance: 'المبلغ أكبر من رصيدك المتاح.',
};

export class WithdrawError extends Error {}

function invalidateSeller() {
  void queryClient.invalidateQueries({ queryKey: ['seller'] });
}

export type RequestedWithdrawal = {
  id: string;
  code: string;
  amount: number;
  method: PayoutMethod;
  account: string;
};

export function useRequestWithdrawal() {
  return useMutation({
    mutationFn: async (amount: number): Promise<RequestedWithdrawal> => {
      const { data, error } = await supabase.rpc('request_affiliate_withdrawal', { p_amount: amount });
      if (error) {
        if (__DEV__) console.warn('[request_affiliate_withdrawal]', error.message);
        throw new WithdrawError(WITHDRAW_ERRORS[error.message] ?? 'ما قدرناش نبعت الطلب، جرّب تاني.');
      }
      const w = data as {
        id: string;
        code: string;
        amount: number | string;
        method: string;
        account: string;
      };
      return {
        id: w.id,
        code: w.code,
        amount: Number(w.amount),
        method: w.method === 'ip' ? 'ip' : 'vf',
        account: w.account,
      };
    },
    onSettled: invalidateSeller,
  });
}

export function useCancelWithdrawal() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.rpc('cancel_my_withdrawal', {
        p_withdrawal: id,
      });
      if (error || !data) throw new WithdrawError('ما قدرناش نلغي الطلب. يمكن يكون اتراجع خلاص.');
    },
    onSettled: invalidateSeller,
  });
}

const PAYOUT_ERRORS: Record<string, string> = {
  invalid_payout_method: 'اختار محفظة موبايل أو إنستاباي.',
  invalid_payout_account: 'اكتب رقم محفظة صحيح، أو عنوان إنستاباي زي name@instapay.',
  withdrawal_pending: 'عندك طلب سحب لسه بيتراجع. غيّر الحساب بعد ما يتقفل.',
  affiliate_not_active: 'حسابك متوقف، كلّم الدعم.',
};

/** Changes where withdrawals go. The next withdrawal within 72 hours gets an extra review. */
export function useUpdatePayout() {
  return useMutation({
    mutationFn: async ({ method, account }: { method: PayoutMethod; account: string }) => {
      const { error } = await supabase.rpc('update_my_payout', {
        p_method: method,
        p_account: account.trim(),
      });
      if (error) {
        if (__DEV__) console.warn('[update_my_payout]', error.message);
        throw new WithdrawError(PAYOUT_ERRORS[error.message] ?? 'ما قدرناش نغيّر الحساب، جرّب تاني.');
      }
      await loadSellerProfile();
    },
    onSettled: invalidateSeller,
  });
}
