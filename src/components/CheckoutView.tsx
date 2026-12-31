import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Banknote,
  Building2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Store as StoreIcon,
  Trash2,
  Truck,
} from 'lucide-react';
import {
  BANKAK_ACCOUNT_INFO,
  DEFAULT_FLAVOR,
  DELIVERY_FEE_DEFERRED_LABEL,
  DELIVERY_ZONES,
  FIELD_LIMITS,
  FLAVORS,
  GRIND_OPTIONS,
  PICKUP_LOCATION_TEXT,
  PRODUCTS,
  calculateOrderTotals,
  formatSdg,
  getFlavorLabel,
  getGrindLabel,
  getProductById,
  getProductUnitPrice,
  getZoneById,
  validateCheckoutForm,
  type CheckoutFormState,
  type FlavorId,
  type GrindOptionId,
  type OrderCartItem,
  type ProductItem,
  type ValidationErrors,
} from '../utils/storeLogic';

interface CheckoutViewProps {
  items: OrderCartItem[];
  form: CheckoutFormState;
  onUpdateQuantity: (index: number, nextQuantity: number) => void;
  onUpdateFlavor: (index: number, nextFlavor: FlavorId) => void;
  onUpdateGrind: (index: number, nextGrind: GrindOptionId) => void;
  onRemoveItem: (index: number) => void;
  onQuickAddProduct: (productId: ProductItem['id']) => void;
  onFormChange: (patch: Partial<CheckoutFormState>) => void;
  onSubmitOrder: () => void;
  onBackToStore: () => void;
}

export default function CheckoutView({
  items,
  form,
  onUpdateQuantity,
  onUpdateFlavor,
  onUpdateGrind,
  onRemoveItem,
  onQuickAddProduct,
  onFormChange,
  onSubmitOrder,
  onBackToStore,
}: CheckoutViewProps) {
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);

  const totals = calculateOrderTotals(items, form.fulfillment, form.zoneId);
  const selectedZone = getZoneById(form.zoneId);

  const clearFieldError = (field: keyof ValidationErrors) => {
    if (!submittedOnce) return;
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);
    const nextErrors = validateCheckoutForm(form, items);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    onSubmitOrder();
  };

  return (
    <section
      id="checkout"
      aria-labelledby="checkout-heading"
      className="relative z-10 min-h-screen px-4 pb-24 pt-24 sm:px-8 sm:pt-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Top Back Navigation, Stepper & Title */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-gold/20 pb-6">
          <div>
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap font-body text-sm font-medium text-gold-soft transition-colors hover:text-gold"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>العودة إلى المتجر</span>
            </button>
            <h1
              id="checkout-heading"
              className="mt-2 font-display text-3xl font-black text-latte sm:text-4xl"
            >
              تفاصيل الطلب وإتمام الشراء
            </h1>
            <p className="mt-1.5 font-body text-sm text-latte-dim sm:text-base">
              اضبط عبواتك ودرجة الطحن، وحدد منطقة التوصيل أو الاستلام المباشر لإصدار فاتورتك فوراً.
            </p>
          </div>

          <div
            aria-label="خطوات الطلب"
            className="flex items-center gap-3 font-body text-xs text-latte-dim sm:text-sm"
          >
            <span className="font-bold text-gold">01. العبوات</span>
            <span aria-hidden="true" className="text-gold/40">
              /
            </span>
            <span className="font-bold text-gold">02. الاستلام والدفع</span>
            <span aria-hidden="true" className="text-gold/40">
              /
            </span>
            <span>03. تأكيد الفاتورة</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid items-start gap-8 lg:grid-cols-12">
          {/* RTL Start (Right): Order Items + Customer & Delivery Details + Payment */}
          <div className="space-y-6 lg:col-span-7">
            {/* 1. Selected Items & Customization */}
            <div className="glass-card rounded-3xl p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/20 pb-4">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="h-5 w-5 text-gold" aria-hidden="true" />
                  <h2 className="font-display text-xl font-extrabold text-latte">
                    محتويات الطلب
                  </h2>
                </div>
                <span className="font-body text-sm text-gold-soft tabular-nums">
                  {totals.itemsCount} عبوات مختارة
                </span>
              </div>

              {errors.items && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-2.5 font-body text-sm text-red-200"
                >
                  {errors.items}
                </p>
              )}

              {items.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="font-body text-base text-latte-dim">
                    لم تقم بإضافة أي عبوة بعد. اختر من العبوات المتاحة أدناه للبدء:
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-gold/15">
                  {items.map((item, index) => {
                    const product = getProductById(item.productId);
                    const safeFlavor = item.flavor ?? DEFAULT_FLAVOR;
                    const unitPrice = getProductUnitPrice(item.productId, safeFlavor);
                    const lineTotal = unitPrice * item.quantity;
                    return (
                      <li
                        key={`${item.productId}-${safeFlavor}-${item.grind}-${index}`}
                        className="flex flex-col gap-3.5 py-5 first:pt-4 last:pb-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-baseline gap-3">
                            <h3 className="font-display text-lg font-extrabold text-latte">
                              {product.name}
                            </h3>
                            <span className="font-body text-sm text-gold-soft tabular-nums">
                              {formatSdg(unitPrice)} / للعبوة
                            </span>
                          </div>

                          <div className="flex items-center gap-3 sm:gap-4">
                            <div className="flex items-center gap-1.5 rounded-full border border-gold/30 bg-espresso-deep/80 p-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateQuantity(index, item.quantity - 1);
                                  clearFieldError('items');
                                }}
                                aria-label={`تقليل كمية ${product.name}`}
                                className="flex h-9 w-9 items-center justify-center rounded-full text-latte transition-colors hover:bg-gold/15 hover:text-gold"
                              >
                                <Minus className="h-4 w-4" aria-hidden="true" />
                              </button>

                              <span
                                className="min-w-[28px] text-center font-display text-base font-bold text-latte tabular-nums"
                                aria-label={`الكمية ${item.quantity}`}
                              >
                                {item.quantity}
                              </span>

                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateQuantity(index, item.quantity + 1);
                                  clearFieldError('items');
                                }}
                                aria-label={`زيادة كمية ${product.name}`}
                                className="flex h-9 w-9 items-center justify-center rounded-full text-latte transition-colors hover:bg-gold/15 hover:text-gold"
                              >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="min-w-[88px] text-end font-display text-base font-bold text-gold tabular-nums">
                              {formatSdg(lineTotal)}
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(index)}
                              aria-label={`حذف ${product.name}`}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/20 text-latte-dim transition-colors hover:border-red-400/50 hover:text-red-300"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`flavor-${index}`}
                              className="mb-1 block font-body text-xs text-latte-dim"
                            >
                              النكهة
                            </label>
                            <select
                              id={`flavor-${index}`}
                              value={safeFlavor}
                              onChange={(e) =>
                                onUpdateFlavor(index, e.target.value as FlavorId)
                              }
                              className="min-h-[42px] w-full rounded-xl border border-gold/25 bg-espresso-deep/90 px-3 py-1.5 font-body text-sm text-latte focus:border-gold focus:outline-none"
                            >
                              {FLAVORS.map((flav) => (
                                <option key={flav.id} value={flav.id}>
                                  {flav.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor={`grind-${index}`}
                              className="mb-1 block font-body text-xs text-latte-dim"
                            >
                              درجة الطحن
                            </label>
                            <select
                              id={`grind-${index}`}
                              value={item.grind}
                              onChange={(e) =>
                                onUpdateGrind(index, e.target.value as GrindOptionId)
                              }
                              className="min-h-[42px] w-full rounded-xl border border-gold/25 bg-espresso-deep/90 px-3 py-1.5 font-body text-sm text-latte focus:border-gold focus:outline-none"
                            >
                              {GRIND_OPTIONS.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Quick Add Other Pouch Sizes */}
              <div className="mt-5 border-t border-gold/20 pt-4">
                <p className="mb-3 font-body text-xs font-medium text-latte-dim">
                  إضافة عبوة أخرى إلى طلبك:
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {PRODUCTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onQuickAddProduct(p.id);
                        clearFieldError('items');
                      }}
                      className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full border border-gold/30 bg-espresso-deep/65 px-4 py-1.5 font-body text-xs font-medium text-latte transition-colors hover:border-gold hover:text-gold"
                    >
                      <Plus className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                      <span>{p.name}</span>
                      <span className="text-gold-soft tabular-nums">({formatSdg(p.priceSdg)})</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Customer Info & Delivery / Pickup Choice */}
            <div className="glass-card rounded-3xl p-5 sm:p-7">
              <div className="flex items-center gap-2.5 border-b border-gold/20 pb-4">
                <MapPin className="h-5 w-5 text-gold" aria-hidden="true" />
                <h2 className="font-display text-xl font-extrabold text-latte">
                  بيانات العميل والاستلام
                </h2>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="customer-name"
                    className="mb-1.5 block font-body text-sm font-medium text-latte"
                  >
                    الاسم الكامل
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.customerName}
                    autoComplete="name"
                    value={form.customerName}
                    onChange={(e) => {
                      onFormChange({ customerName: e.target.value });
                      clearFieldError('customerName');
                    }}
                    placeholder="مثال: محمد الفاتح عثمان"
                    className="min-h-[44px] w-full rounded-xl border border-gold/30 bg-espresso-deep/85 px-4 py-2.5 font-body text-sm text-latte placeholder:text-latte-dim/50 focus:border-gold focus:outline-none"
                  />
                  {errors.customerName && (
                    <p role="alert" className="mt-1.5 font-body text-xs text-red-300">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="customer-phone"
                    className="mb-1.5 block font-body text-sm font-medium text-latte"
                  >
                    رقم الهاتف / واتساب
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    required
                    maxLength={FIELD_LIMITS.phone}
                    value={form.phone}
                    onChange={(e) => {
                      onFormChange({ phone: e.target.value });
                      clearFieldError('phone');
                    }}
                    placeholder="0118222378"
                    className="min-h-[44px] w-full rounded-xl border border-gold/30 bg-espresso-deep/85 px-4 py-2.5 text-end font-body text-sm text-latte tabular-nums placeholder:text-latte-dim/50 focus:border-gold focus:outline-none"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1.5 font-body text-xs text-red-300">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Fulfillment Mode Toggle */}
              <div className="mt-6">
                <span className="mb-2 block font-body text-sm font-medium text-latte">
                  طريقة الاستلام
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    aria-pressed={form.fulfillment === 'delivery'}
                    onClick={() => onFormChange({ fulfillment: 'delivery' })}
                    className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-4 py-3 font-display text-sm font-bold transition-colors ${
                      form.fulfillment === 'delivery'
                        ? 'border-gold bg-gold/20 text-gold'
                        : 'border-gold/25 bg-espresso-deep/60 text-latte-dim hover:border-gold/50 hover:text-latte'
                    }`}
                  >
                    <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>التوصيل للمنزل</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={form.fulfillment === 'pickup'}
                    onClick={() => {
                      onFormChange({ fulfillment: 'pickup' });
                      clearFieldError('address');
                      clearFieldError('zoneId');
                    }}
                    className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-4 py-3 font-display text-sm font-bold transition-colors ${
                      form.fulfillment === 'pickup'
                        ? 'border-gold bg-gold/20 text-gold'
                        : 'border-gold/25 bg-espresso-deep/60 text-latte-dim hover:border-gold/50 hover:text-latte'
                    }`}
                  >
                    <StoreIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>الاستلام المباشر</span>
                  </button>
                </div>
              </div>

              {form.fulfillment === 'delivery' ? (
                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="delivery-zone"
                      className="mb-1.5 block font-body text-sm font-medium text-latte"
                    >
                      منطقة / مدينة التوصيل
                    </label>
                    <select
                      id="delivery-zone"
                      value={form.zoneId}
                      onChange={(e) => {
                        onFormChange({ zoneId: e.target.value });
                        clearFieldError('zoneId');
                      }}
                      className="min-h-[44px] w-full rounded-xl border border-gold/30 bg-espresso-deep/85 px-4 py-2.5 font-body text-sm text-latte focus:border-gold focus:outline-none"
                    >
                      {DELIVERY_ZONES.map((zone) => (
                        <option key={zone.id} value={zone.id}>
                          {zone.name} — ({zone.etaLabel})
                        </option>
                      ))}
                    </select>
                    <p className="mt-2 font-body text-xs text-gold-soft/90">
                      تُحدد رسوم التوصيل لاحقاً بعد تأكيد الموقع الدقيق عبر واتساب.
                    </p>
                    {errors.zoneId && (
                      <p role="alert" className="mt-1.5 font-body text-xs text-red-300">
                        {errors.zoneId}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-address"
                      className="mb-1.5 block font-body text-sm font-medium text-latte"
                    >
                      العنوان التفصيلي وأقرب معلم
                    </label>
                    <textarea
                      id="delivery-address"
                      rows={2}
                      required
                      maxLength={FIELD_LIMITS.address}
                      autoComplete="street-address"
                      value={form.address}
                      onChange={(e) => {
                        onFormChange({ address: e.target.value });
                        clearFieldError('address');
                      }}
                      placeholder="الحي، الشارع، رقم المنزل أو أقرب معلم بارز"
                      className="w-full rounded-xl border border-gold/30 bg-espresso-deep/85 px-4 py-2.5 font-body text-sm text-latte placeholder:text-latte-dim/50 focus:border-gold focus:outline-none"
                    />
                    {errors.address && (
                      <p role="alert" className="mt-1.5 font-body text-xs text-red-300">
                        {errors.address}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-gold/25 bg-espresso-deep/75 p-4">
                  <p className="font-display text-sm font-bold text-gold">
                    استلام مباشر مجاني
                  </p>
                  <p className="mt-1 font-body text-sm leading-relaxed text-latte-dim">
                    {PICKUP_LOCATION_TEXT}
                  </p>
                </div>
              )}
            </div>

            {/* 3. Payment Method & Notes */}
            <div className="glass-card rounded-3xl p-5 sm:p-7">
              <div className="flex items-center gap-2.5 border-b border-gold/20 pb-4">
                <Banknote className="h-5 w-5 text-gold" aria-hidden="true" />
                <h2 className="font-display text-xl font-extrabold text-latte">
                  وسيلة الدفع والملاحظات
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={form.paymentMethod === 'cod'}
                  onClick={() => onFormChange({ paymentMethod: 'cod' })}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-4 py-3 font-display text-sm font-bold transition-colors ${
                    form.paymentMethod === 'cod'
                      ? 'border-gold bg-gold/20 text-gold'
                      : 'border-gold/25 bg-espresso-deep/60 text-latte-dim hover:border-gold/50 hover:text-latte'
                  }`}
                >
                  <Banknote className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>الدفع عند الاستلام</span>
                </button>

                <button
                  type="button"
                  aria-pressed={form.paymentMethod === 'bankak'}
                  onClick={() => onFormChange({ paymentMethod: 'bankak' })}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-4 py-3 font-display text-sm font-bold transition-colors ${
                    form.paymentMethod === 'bankak'
                      ? 'border-gold bg-gold/20 text-gold'
                      : 'border-gold/25 bg-espresso-deep/60 text-latte-dim hover:border-gold/50 hover:text-latte'
                  }`}
                >
                  <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>تحويل بنكي عبر بنكك</span>
                </button>
              </div>

              {form.paymentMethod === 'bankak' && (
                <div className="mt-4 space-y-3 rounded-2xl border border-gold/25 bg-espresso-deep/75 p-4">
                  <p className="font-body text-sm leading-relaxed text-latte-dim">
                    {BANKAK_ACCOUNT_INFO}
                  </p>
                  <div>
                    <label
                      htmlFor="bankak-ref"
                      className="mb-1.5 block font-body text-xs font-medium text-latte"
                    >
                      رقم العملية المرجعي في بنكك (اختياري)
                    </label>
                    <input
                      id="bankak-ref"
                      type="text"
                      maxLength={FIELD_LIMITS.bankakRef}
                      value={form.bankakRef}
                      onChange={(e) => onFormChange({ bankakRef: e.target.value })}
                      placeholder="يمكنك كتابة رقم الإشعار الآن أو إرساله عبر واتساب"
                      className="min-h-[42px] w-full rounded-xl border border-gold/30 bg-espresso-deep px-4 py-2 font-body text-sm text-latte placeholder:text-latte-dim/50 focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="mt-5">
                <label
                  htmlFor="order-notes"
                  className="mb-1.5 block font-body text-sm font-medium text-latte"
                >
                  ملاحظات إضافية (اختياري)
                </label>
                <textarea
                  id="order-notes"
                  rows={2}
                  maxLength={FIELD_LIMITS.notes}
                  value={form.notes}
                  onChange={(e) => onFormChange({ notes: e.target.value })}
                  placeholder="مثال: وقت التوصيل المفضل أو أي تفاصيل خاصة بالتغليف"
                  className="w-full rounded-xl border border-gold/30 bg-espresso-deep/85 px-4 py-2.5 font-body text-sm text-latte placeholder:text-latte-dim/50 focus:border-gold focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* RTL End (Left): Sticky Order Summary & Final Confirmation CTA */}
          <aside className="glass-card rounded-3xl p-5 sm:p-7 lg:sticky lg:top-24 lg:col-span-5">
            <h2 className="border-b border-gold/20 pb-4 font-display text-xl font-extrabold text-latte">
              ملخص الفاتورة
            </h2>

            {items.length === 0 ? (
              <p className="py-6 font-body text-sm text-latte-dim">
                لا توجد عبوات في الفاتورة حاليًا.
              </p>
            ) : (
              <ul className="divide-y divide-gold/15 py-2">
                {items.map((item, idx) => {
                  const product = getProductById(item.productId);
                  const safeFlavor = item.flavor ?? DEFAULT_FLAVOR;
                  const unitPrice = getProductUnitPrice(item.productId, safeFlavor);
                  return (
                    <li
                      key={`${item.productId}-${safeFlavor}-${item.grind}-${idx}`}
                      className="flex items-start justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="font-display text-sm font-bold text-latte">
                          {product.name} — {getFlavorLabel(safeFlavor)}{' '}
                          <span className="text-gold-soft tabular-nums">× {item.quantity}</span>
                        </p>
                        <p className="mt-0.5 font-body text-xs text-latte-dim">
                          {getGrindLabel(item.grind)}
                        </p>
                      </div>
                      <span className="shrink-0 font-display text-sm font-bold text-latte tabular-nums">
                        {formatSdg(unitPrice * item.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-3 space-y-3 border-t border-gold/20 pt-4 font-body text-sm">
              <div className="flex items-center justify-between text-latte-dim">
                <span>إجمالي العبوات</span>
                <span className="font-bold text-latte tabular-nums">
                  {formatSdg(totals.subtotalSdg)}
                </span>
              </div>

              <div className="flex items-center justify-between text-latte-dim">
                <span>
                  {form.fulfillment === 'delivery'
                    ? `التوصيل (${selectedZone?.name ?? ''})`
                    : 'الاستلام المباشر'}
                </span>
                <span className="font-bold text-gold-soft">
                  {form.fulfillment === 'delivery'
                    ? DELIVERY_FEE_DEFERRED_LABEL
                    : 'مجاني'}
                </span>
              </div>

              <div className="border-t border-gold/25 pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-extrabold text-latte">
                    {form.fulfillment === 'delivery' ? 'الإجمالي الحالي' : 'الإجمالي النهائي'}
                  </span>
                  <span
                    data-testid="checkout-grand-total"
                    className="font-display text-2xl font-black text-gold tabular-nums"
                  >
                    {formatSdg(totals.grandTotalSdg)}
                  </span>
                </div>
                {form.fulfillment === 'delivery' && (
                  <p className="mt-1.5 text-end font-body text-xs text-latte-dim">
                    غير شامل رسوم التوصيل — تُحدد لاحقاً حسب الموقع
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="shadow-gold-glow mt-7 inline-flex min-h-[50px] w-full items-center justify-center whitespace-nowrap rounded-full bg-gradient-to-l from-gold-soft to-gold px-6 py-3.5 font-display text-base font-extrabold text-espresso-deep transition-all duration-200 hover:brightness-110 active:scale-95"
            >
              تأكيد وإتمام الطلب
            </button>

            <p className="mt-4 text-center font-body text-xs leading-relaxed text-latte-dim">
              بعد التأكيد ستظهر فاتورتك الكاملة مع إمكانية إرسالها مباشرة عبر واتساب لتجهيز الطلب فورًا.
            </p>
          </aside>
        </form>
      </div>
    </section>
  );
}
