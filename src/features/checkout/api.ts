import { useMutation, useQuery } from '@tanstack/react-query';

import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';
import type { CartItem } from '@/store/cart';
import { activeClickIds, useLinkClicksStore } from '@/store/linkClicks';

import { useUserId } from '../account/session';

/* The server prices everything: quote_cart() for the summary, place_order()
   to buy. The app never sends a price; it sends the total it showed so the
   server can refuse if the price changed in between. */

export type QuoteLine = {
  product_id: string;
  name_ar: string;
  options_ar: string | null;
  qty: number;
  list_price_egp: number;
  unit_price_egp: number;
  line_total_egp: number;
};

export type Quote = {
  lines: QuoteLine[];
  governorate_ar: string;
  delivery_days_min: number | null;
  delivery_days_max: number | null;
  charged_weight_kg: number;
  list_total_egp: number;
  discount_egp: number;
  subtotal_egp: number;
  shipping_egp: number;
  service_fee_pct: number;
  service_fee_egp: number;
  total_egp: number;
};

export function cartPayload(items: CartItem[]) {
  return items.map((i) => ({
    product_id: i.productId,
    qty: i.qty,
    ...(i.colorIndex != null ? { color_index: i.colorIndex } : {}),
    ...(i.sizeIndex != null ? { size_index: i.sizeIndex } : {}),
  }));
}

export function useQuote(items: CartItem[], governorateId: string | null | undefined) {
  const payload = cartPayload(items);
  // Seller links opened on this phone: the server applies the link price if one still counts.
  const clicks = useLinkClicksStore((s) => s.clicks);
  return useQuery({
    queryKey: ['quote', governorateId, payload, clicks],
    enabled: !!governorateId && items.length > 0,
    staleTime: 0,
    retry: false,
    queryFn: async (): Promise<Quote> => {
      const { data, error } = await supabase.rpc('quote_cart', {
        p_items: payload,
        p_governorate: governorateId,
        p_clicks: activeClickIds(),
      });
      if (error) throw error;
      return data as Quote;
    },
  });
}

export type PaymentMethod = 'instapay' | 'wallet';
export type PaymentOptions = { hold_hours: number; methods: { method: PaymentMethod; pay_to: string }[] };

export const METHOD_AR: Record<string, string> = {
  instapay: 'إنستاباي',
  wallet: 'محفظة موبايل (فودافون كاش وغيرها)',
};

export function usePaymentOptions() {
  return useQuery({
    queryKey: ['payment-options'],
    queryFn: async (): Promise<PaymentOptions> => {
      const { data, error } = await supabase.rpc('payment_options');
      if (error) throw error;
      return data as PaymentOptions;
    },
  });
}

export type PlacedOrder = {
  order_id: string;
  code: string;
  total_egp: number;
  pay_to?: string;
  payment_due_at: string;
  repeated: boolean;
};

export function usePlaceOrder() {
  return useMutation({
    mutationFn: async (input: {
      items: CartItem[];
      addressId: string;
      method: PaymentMethod;
      expectedTotal: number;
      requestId: string;
      notes?: string;
    }): Promise<PlacedOrder> => {
      const { data, error } = await supabase.rpc('place_order', {
        p_items: cartPayload(input.items),
        p_address_id: input.addressId,
        p_payment_method: input.method,
        p_expected_total: input.expectedTotal,
        p_request_id: input.requestId,
        p_notes: input.notes?.trim() || null,
        p_clicks: activeClickIds(),
      });
      if (error) throw error;
      return data as PlacedOrder;
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['me', 'orders'] });
      void queryClient.invalidateQueries({ queryKey: ['quote'] });
    },
  });
}

/* ── my orders ────────────────────────────────────────────────────────── */

export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned'
  | 'refunded';

export type PaymentStatus = 'awaiting' | 'submitted' | 'paid' | 'expired' | 'cancelled' | 'refund_due' | 'refunded';

export type MyOrder = {
  id: string;
  code: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string;
  payment_due_at: string | null;
  payment_reference: string | null;
  payment_rejected_reason: string | null;
  total_egp: number;
  subtotal_egp: number;
  discount_egp: number;
  shipping_fee_egp: number;
  service_fee_egp: number;
  delivery_days_min: number | null;
  delivery_days_max: number | null;
  courier_name: string | null;
  tracking_number: string | null;
  cancel_reason: string | null;
  shipping_address: {
    recipient_name?: string;
    phone?: string;
    governorate_ar?: string;
    area?: string;
    street?: string;
    building?: string;
    floor?: string | null;
    apartment?: string | null;
  } | null;
  created_at: string;
  confirmed_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  order_items: {
    id: string;
    product_name_ar: string;
    options_ar: string | null;
    qty: number;
    unit_price_egp: number;
    line_total_egp: number | null;
    status: OrderStatus;
  }[];
  order_returns: MyReturn[];
};

export type ReturnReason = 'changed_mind' | 'defective' | 'wrong_item' | 'damaged';
export type ReturnStatus = 'requested' | 'approved' | 'received' | 'refunded' | 'rejected' | 'cancelled';

export type MyReturn = {
  id: string;
  code: string;
  reason: ReturnReason;
  status: ReturnStatus;
  refund_egp: number;
  return_fee_egp: number;
  refund_method: RefundMethod;
  refund_to: string;
  pickup_courier: string | null;
  pickup_tracking: string | null;
  reject_reason: string | null;
  requested_at: string;
  refunded_at: string | null;
  order_return_items: { order_item_id: string; qty: number }[];
};

const ORDER_COLS = `id, code, status, payment_status, payment_method, payment_due_at, payment_reference,
  payment_rejected_reason, total_egp, subtotal_egp, discount_egp, shipping_fee_egp, service_fee_egp,
  delivery_days_min, delivery_days_max, courier_name, tracking_number, cancel_reason, shipping_address,
  created_at, confirmed_at, shipped_at, delivered_at, cancelled_at,
  order_items(id, product_name_ar, options_ar, qty, unit_price_egp, line_total_egp, status),
  order_returns(id, code, reason, status, refund_egp, return_fee_egp, refund_method, refund_to,
    pickup_courier, pickup_tracking, reject_reason, requested_at, refunded_at,
    order_return_items(order_item_id, qty))`;

export function useMyOrders() {
  const uid = useUserId();
  return useQuery({
    queryKey: ['me', 'orders', uid],
    enabled: !!uid,
    // Status changes from the admin side; always refetch when the screen opens.
    staleTime: 0,
    queryFn: async (): Promise<MyOrder[]> => {
      const { data, error } = await supabase
        .from('orders')
        .select(ORDER_COLS)
        .eq('customer_id', uid!)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data ?? []) as unknown as MyOrder[];
    },
  });
}

export function useMyOrder(id: string | undefined) {
  const uid = useUserId();
  return useQuery({
    queryKey: ['me', 'orders', uid, id],
    enabled: !!uid && !!id,
    staleTime: 0,
    refetchInterval: 60_000,
    queryFn: async (): Promise<MyOrder | null> => {
      const { data, error } = await supabase.from('orders').select(ORDER_COLS).eq('id', id!).maybeSingle();
      if (error) throw error;
      return data as unknown as MyOrder | null;
    },
  });
}

export function useSubmitReference() {
  return useMutation({
    mutationFn: async ({ orderId, reference }: { orderId: string; reference: string }) => {
      const { error } = await supabase.rpc('submit_payment_reference', {
        p_order_id: orderId,
        p_reference: reference,
      });
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['me', 'orders'] }),
  });
}

export function useCancelOrder() {
  return useMutation({
    mutationFn: async (orderId: string) => {
      const { error } = await supabase.rpc('cancel_my_order', { p_order_id: orderId });
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['me', 'orders'] }),
  });
}

/* ── returns ──────────────────────────────────────────────────────────── */

export type RefundMethod = 'instapay' | 'wallet';
export type ReturnPolicy = { window_days: number; changed_mind_fee_egp: number };
export type ReturnLine = { order_item_id: string; qty: number };

export type ReturnQuote = {
  fault: boolean;
  items_egp: number;
  shipping_refund_egp: number;
  service_fee_refund_egp: number;
  return_fee_egp: number;
  refund_egp: number;
  window_ends_at: string;
};

export function useReturnPolicy() {
  return useQuery({
    queryKey: ['return-policy'],
    queryFn: async (): Promise<ReturnPolicy> => {
      const { data, error } = await supabase.rpc('return_policy');
      if (error) throw error;
      return data as ReturnPolicy;
    },
  });
}

/** Units of each order line that are not already in a live return. */
export function returnableQty(order: MyOrder): Record<string, number> {
  const taken: Record<string, number> = {};
  for (const r of order.order_returns ?? []) {
    if (r.status === 'rejected' || r.status === 'cancelled') continue;
    for (const l of r.order_return_items ?? []) taken[l.order_item_id] = (taken[l.order_item_id] ?? 0) + l.qty;
  }
  const out: Record<string, number> = {};
  for (const i of order.order_items) out[i.id] = i.status === 'delivered' ? Math.max(0, i.qty - (taken[i.id] ?? 0)) : 0;
  return out;
}

export function openReturn(order: MyOrder) {
  return (order.order_returns ?? []).find((r) => ['requested', 'approved', 'received'].includes(r.status));
}

/** When the customer can still ask, or null. Uses the server's window. */
export function returnDeadline(order: MyOrder, policy: ReturnPolicy | undefined): Date | null {
  if (!policy || order.status !== 'delivered' || !order.delivered_at) return null;
  const end = new Date(new Date(order.delivered_at).getTime() + policy.window_days * 86_400_000);
  return end.getTime() > Date.now() ? end : null;
}

export function useReturnQuote(orderId: string | undefined, lines: ReturnLine[], reason: ReturnReason | null) {
  return useQuery({
    queryKey: ['return-quote', orderId, reason, lines],
    enabled: !!orderId && !!reason && lines.length > 0,
    staleTime: 0,
    retry: false,
    queryFn: async (): Promise<ReturnQuote> => {
      const { data, error } = await supabase.rpc('quote_my_return', {
        p_order_id: orderId,
        p_items: lines,
        p_reason: reason,
      });
      if (error) throw error;
      return data as ReturnQuote;
    },
  });
}

export function useRequestReturn() {
  return useMutation({
    mutationFn: async (input: {
      orderId: string;
      lines: ReturnLine[];
      reason: ReturnReason;
      details: string;
      method: RefundMethod;
      refundTo: string;
    }): Promise<{ return_id: string; code: string; refund_egp: number }> => {
      const { data, error } = await supabase.rpc('request_return', {
        p_order_id: input.orderId,
        p_items: input.lines,
        p_reason: input.reason,
        p_details: input.details.trim() || null,
        p_refund_method: input.method,
        p_refund_to: input.refundTo,
      });
      if (error) throw error;
      return data as { return_id: string; code: string; refund_egp: number };
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['me', 'orders'] }),
  });
}

export function useCancelReturn() {
  return useMutation({
    mutationFn: async (returnId: string) => {
      const { error } = await supabase.rpc('cancel_my_return', { p_return_id: returnId });
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['me', 'orders'] }),
  });
}

export const RETURN_REASON_AR: Record<ReturnReason, string> = {
  defective: 'فيه عيب أو مش شغال',
  damaged: 'وصل مكسور أو متضرر',
  wrong_item: 'وصلني منتج غير اللي طلبته',
  changed_mind: 'غيّرت رأيي',
};

export const RETURN_STATUS_AR: Record<ReturnStatus, { label: string; tone: 'violet' | 'orange' | 'green' | 'red' }> = {
  requested: { label: 'بنراجع طلبك', tone: 'orange' },
  approved: { label: 'اتوافق عليه · المندوب هيستلم منك', tone: 'violet' },
  received: { label: 'استلمناه · الفلوس جاية', tone: 'violet' },
  refunded: { label: 'الفلوس رجعتلك', tone: 'green' },
  rejected: { label: 'اترفض', tone: 'red' },
  cancelled: { label: 'إنت لغيته', tone: 'red' },
};

export const REFUND_METHOD_AR: Record<RefundMethod, string> = {
  wallet: 'محفظة موبايل',
  instapay: 'إنستاباي',
};

/* ── labels ───────────────────────────────────────────────────────────── */

/** One line the customer understands, from the order + payment state. */
export function orderStage(o: Pick<MyOrder, 'status' | 'payment_status'>): { label: string; tone: 'violet' | 'orange' | 'green' | 'red' } {
  if (o.status === 'cancelled') {
    if (o.payment_status === 'expired') return { label: 'اتلغى · الدفع ما وصلش في المعاد', tone: 'red' };
    if (o.payment_status === 'refund_due') return { label: 'اتلغى · فلوسك هترجعلك', tone: 'red' };
    return { label: 'اتلغى', tone: 'red' };
  }
  if (o.payment_status === 'awaiting') return { label: 'مستني التحويل', tone: 'orange' };
  if (o.payment_status === 'submitted') return { label: 'بنراجع التحويل', tone: 'violet' };
  const map: Record<OrderStatus, string> = {
    new: 'جديد',
    confirmed: 'الدفع اتأكد',
    processing: 'بيتجهز',
    shipped: 'في الطريق',
    delivered: 'اتسلّم',
    cancelled: 'اتلغى',
    returned: 'مرتجع',
    refunded: 'الفلوس رجعت',
  };
  return { label: map[o.status], tone: o.status === 'delivered' ? 'green' : 'violet' };
}

export function newRequestId() {
  // RFC 4122 v4 from Math.random: enough to tell two taps apart.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
