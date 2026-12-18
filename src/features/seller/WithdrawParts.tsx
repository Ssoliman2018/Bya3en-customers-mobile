import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { type Withdrawal, dshort, fmt } from '@/features/seller/ledger';
import { SD, STATUS } from '@/features/seller/ui';
import { PAYOUT_HINT } from '@/features/seller/withdraw';
import { PAYOUT_METHODS, type PayoutMethod, REGISTER_PAYOUT_METHODS } from '@/store/seller';
import { colors, fonts } from '@/theme';

const WD_LABEL: Record<Withdrawal['status'], string> = {
  pending: 'قيد المراجعة',
  confirmed: 'اتوافق',
  withdrawn: 'اتحوّل',
  cancelled: 'اتلغى',
};

export function WithdrawalStatusBadge({ status }: { status: Withdrawal['status'] }) {
  const st = STATUS[status];
  return (
    <View style={[styles.badge, { backgroundColor: st.bg }]}>
      <Icon name={st.icon} size={12} color={st.fg} strokeWidth={2} />
      <Text style={[styles.badgeText, { color: st.fg }]}>{WD_LABEL[status]}</Text>
    </View>
  );
}

/** Prototype `wdHistory()` row. */
export function WithdrawalRow({ w, last }: { w: Withdrawal; last?: boolean }) {
  const m = PAYOUT_METHODS[w.method];
  return (
    <View style={[styles.wd, last && styles.wdLast]}>
      <View style={[styles.wdIc, { backgroundColor: m.bg }]}>
        <Text style={styles.lgText}>{m.logo}</Text>
      </View>
      <View style={styles.wdTx}>
        <Text style={styles.wdName}>
          {m.name} · <Text style={styles.num}>{w.id}</Text>
        </Text>
        <Text style={styles.wdMeta}>
          {dshort(w.date)}
          {w.paid ? ` · اتحوّل ${dshort(w.paid)}` : ''}
        </Text>
        {w.account ? <Text style={styles.wdMeta}>على {w.account}</Text> : null}
        {w.reference ? (
          <Text style={styles.wdMeta}>
            رقم العملية <Text style={styles.num}>{w.reference}</Text>
          </Text>
        ) : null}
        {w.reason ? <Text style={[styles.wdMeta, { color: STATUS.cancelled.fg }]}>{w.reason}</Text> : null}
      </View>
      <View style={styles.wdAmt}>
        <Text style={[styles.wdAmtText, w.status === 'cancelled' && styles.wdAmtX]}>{fmt(w.amount)} EGP</Text>
        <WithdrawalStatusBadge status={w.status} />
      </View>
    </View>
  );
}

type ListProps = {
  selected: PayoutMethod;
  accounts: Record<PayoutMethod, string>;
  onSelect: (m: PayoutMethod) => void;
  /** حسابي shows "الافتراضية"; the withdraw form shows the payout time instead. */
  variant: 'default' | 'withdraw';
};

/** `.methods` / `.mth` radio list. */
export function PayoutMethodList({ selected, accounts, onSelect, variant }: ListProps) {
  return (
    <View style={styles.methods}>
      {REGISTER_PAYOUT_METHODS.map((k) => {
        const m = PAYOUT_METHODS[k];
        const on = selected === k;
        return (
          <Pressable
            key={k}
            onPress={() => onSelect(k)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={[styles.mth, on && styles.mthOn]}>
            <View style={[styles.lg, { backgroundColor: m.bg }]}>
              <Text style={styles.lgText}>{m.logo}</Text>
            </View>
            <View style={styles.mthTx}>
              <View style={styles.mthNameRow}>
                <Text style={styles.mthName}>{m.name}</Text>
                {variant === 'default' && on ? (
                  <View style={styles.dflt}>
                    <Text style={styles.dfltText}>الحالي</Text>
                  </View>
                ) : null}
              </View>
              {variant === 'withdraw' ? <Text style={styles.hint}>{PAYOUT_HINT[k]}</Text> : null}
              <Text style={styles.acct}>{accounts[k]}</Text>
            </View>
            <View style={[styles.rd, on && styles.rdOn]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  num: {
    fontFamily: fonts.latinMedium,
  },
  badge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 16,
  },
  wd: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: SD.border,
  },
  wdLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  wdIc: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lgText: {
    fontFamily: fonts.latinBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  wdTx: {
    flex: 1,
    minWidth: 0,
  },
  wdName: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: SD.ink,
    textAlign: 'right',
  },
  wdMeta: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: SD.muted,
    textAlign: 'right',
  },
  wdAmt: {
    alignItems: 'flex-start',
    gap: 4,
  },
  wdAmtText: {
    fontFamily: fonts.latinBold,
    fontSize: 14,
    lineHeight: 18,
    color: SD.ink,
  },
  wdAmtX: {
    color: SD.muted,
    textDecorationLine: 'line-through',
  },
  methods: {
    gap: 8,
  },
  mth: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: SD.border,
    backgroundColor: SD.surface,
  },
  mthOn: {
    borderColor: colors.orange,
    backgroundColor: 'rgba(255,138,0,0.08)',
  },
  lg: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mthTx: {
    flex: 1,
  },
  mthNameRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  mthName: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: SD.ink,
  },
  dflt: {
    paddingHorizontal: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255,138,0,0.16)',
  },
  dfltText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    lineHeight: 16,
    color: SD.earn,
  },
  hint: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    color: SD.muted,
    textAlign: 'right',
  },
  acct: {
    marginTop: 2,
    fontFamily: fonts.latinSemibold,
    fontSize: 12,
    lineHeight: 18,
    color: SD.ink,
    textAlign: 'right',
  },
  rd: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: SD.borderStrong,
  },
  rdOn: {
    borderWidth: 7,
    borderColor: colors.orange,
  },
});
