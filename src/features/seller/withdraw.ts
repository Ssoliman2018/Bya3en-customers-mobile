import { useMemo } from 'react';

import { type Withdrawal, ledgerTotals, ledgerWithdrawals, useSellerLedger } from '@/features/seller/demo';
import { DEMO_SELLER_CODE } from '@/features/seller/links';
import type { PayoutMethod, SellerProfile } from '@/store/seller';
import { useWithdrawalsStore } from '@/store/withdrawals';

export const MIN_WITHDRAWAL = 200;

export const PAYOUT_HINT: Record<PayoutMethod, string> = {
  vf: 'خلال 24 ساعة',
  ip: 'خلال 24 ساعة',
  bank: 'من 2 لـ 3 أيام عمل',
};

const DEMO_PHONE = '010 1234 5482';

/** Masked destination account per payout method (prototype `METHODS[k].acct`). */
export function payoutAccounts(profile: SellerProfile | null): Record<PayoutMethod, string> {
  const code = profile?.code ?? DEMO_SELLER_CODE;
  return {
    vf: (profile?.phoneMasked ?? DEMO_PHONE).replace(/\s/g, ''),
    ip: `${code.toLowerCase()}@instapay`,
    bank: 'CIB · EG•• •••• 7731',
  };
}

export function useWithdrawals() {
  const { ledger } = useSellerLedger();
  const requests = useWithdrawalsStore((s) => s.requests);
  return useMemo(() => {
    const ledgerAvailable = ledger ? ledgerTotals(ledger).available : 0;
    const reqPending = requests.reduce((s, r) => s + r.amount, 0);
    const mine: Withdrawal[] = requests.map((r) => ({
      id: r.id,
      amount: r.amount,
      method: r.method,
      status: 'pending',
      date: new Date(r.createdAt),
      paid: null,
      reason: null,
    }));
    return {
      ready: !!ledger,
      available: Math.max(0, ledgerAvailable - reqPending),
      reqPending,
      history: [...mine, ...(ledger ? ledgerWithdrawals(ledger) : [])],
    };
  }, [ledger, requests]);
}

export function nextWithdrawalId(existing: number) {
  return `WD-${30450 + existing}`;
}
