/** Server error codes (raised by the database functions or Supabase Auth) → Arabic. */
const MESSAGES: Record<string, string> = {
  // auth
  invalid_credentials: 'البريد أو كلمة السر مش مظبوطين',
  email_not_confirmed: 'لسه ما أكّدتش بريدك. اكتب الكود اللي وصلك',
  user_already_exists: 'البريد ده عليه حساب. سجّل دخول',
  email_exists: 'البريد ده عليه حساب. سجّل دخول',
  weak_password: 'كلمة السر ضعيفة. خليها 8 حروف على الأقل',
  otp_expired: 'الكود انتهى أو مش صح. اطلب كود جديد',
  over_email_send_rate_limit: 'استنى دقيقة قبل ما تطلب كود تاني',
  over_request_rate_limit: 'محاولات كتير. استنى شوية وجرّب تاني',
  // profile / addresses
  too_many_addresses: 'وصلت لأقصى عدد عناوين (10)',
  // cart & order
  empty_cart: 'السلة فاضية',
  cart_too_big: 'السلة فيها حاجات كتير. قسّمها على أكتر من طلب',
  governorate_unavailable: 'التوصيل للمحافظة دي مش متاح دلوقتي',
  invalid_qty: 'الكمية لازم تكون من 1 لـ 20',
  invalid_option: 'اللون أو المقاس اللي اخترته مش متاح. شيل المنتج وضيفه تاني',
  product_unavailable: 'منتج في السلة مبقاش متاح',
  duplicate_item: 'نفس المنتج بنفس الاختيارات متكرر في السلة',
  out_of_stock: 'منتج في السلة الكمية المطلوبة منه مش موجودة',
  missing_shipping_data: 'منتج في السلة لسه مش جاهز للشحن',
  not_signed_in: 'سجّل دخول الأول',
  profile_required: 'كمّل اسمك ورقم موبايلك الأول',
  payment_method_unavailable: 'طريقة الدفع دي مش متاحة دلوقتي',
  address_not_found: 'اختار عنوان التوصيل',
  notes_too_long: 'الملاحظة طويلة (لحد 500 حرف)',
  too_many_unpaid: 'عندك طلبات لسه مستنية الدفع. ادفعها أو الغيها الأول',
  price_changed: 'السعر اتغيّر. راجع الإجمالي الجديد وأكّد تاني',
  // payment
  invalid_reference: 'رقم العملية لازم يكون من 6 لـ 40 حرف أو رقم',
  order_not_found: 'الطلب مش موجود',
  payment_not_awaited: 'الطلب ده مش مستني دفع',
  payment_window_closed: 'مهلة الدفع خلصت والطلب اتلغى',
  reference_used: 'رقم العملية ده اتسجّل قبل كده',
  cannot_cancel: 'الطلب ده ما ينفعش يتلغي دلوقتي',
  // returns
  not_returnable: 'الطلب ده ما ينفعش يترجع. الإرجاع بعد الاستلام بس',
  return_window_closed: 'مدة الإرجاع خلصت',
  no_items: 'اختار المنتج اللي عايز ترجّعه',
  too_many_items: 'اختار منتجات أقل',
  invalid_item: 'منتج مش في الطلب ده',
  qty_not_returnable: 'الكمية دي أكتر من اللي ينفع يترجع',
  invalid_reason: 'اختار سبب الإرجاع',
  return_open: 'عندك طلب مرتجع لسه شغال على الطلب ده',
  invalid_refund_method: 'اختار هترجعلك الفلوس على إيه',
  invalid_refund_to: 'رقم المحفظة أو عنوان إنستاباي مش مظبوط',
  details_too_long: 'التفاصيل طويلة (لحد 500 حرف)',
  return_not_found: 'طلب المرتجع مش موجود',
  cannot_cancel_return: 'المرتجع ما ينفعش يتلغي بعد ما اتوافق عليه',
};

type ErrorLike = { code?: string; message?: string; error_code?: string } | null | undefined;

export function errorCode(error: unknown): string {
  const e = error as ErrorLike;
  return e?.code && MESSAGES[e.code] ? e.code : (e?.message ?? '');
}

export function errorText(error: unknown, fallback = 'حصلت مشكلة. جرّب تاني'): string {
  const e = error as ErrorLike;
  for (const key of [e?.message, e?.code, e?.error_code]) {
    if (key && MESSAGES[key]) return MESSAGES[key];
  }
  if (e?.message && /network|fetch/i.test(e.message)) return 'مفيش إنترنت. اتأكد من الاتصال وجرّب تاني';
  return fallback;
}
