import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  MessageCircle,
} from 'lucide-react';
import {
  DEFAULT_FLAVOR,
  DELIVERY_FEE_DEFERRED_LABEL,
  buildDetailedWhatsAppOrderUrl,
  formatConfirmedOrderMessage,
  formatSdg,
  getFlavorLabel,
  getGrindLabel,
  getProductById,
  getProductUnitPrice,
  getZoneById,
  type ConfirmedOrder,
} from '../utils/storeLogic';

interface ReceiptViewProps {
  order: ConfirmedOrder;
  onEditOrder: () => void;
  onBackToStore: () => void;
}

export default function ReceiptView({
  order,
  onEditOrder,
  onBackToStore,
}: ReceiptViewProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const whatsappUrl = buildDetailedWhatsAppOrderUrl(order);
  const selectedZone = getZoneById(order.customer.zoneId);

  const handleCopyInvoice = async () => {
    const message = formatConfirmedOrderMessage(order);
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      let textarea: HTMLTextAreaElement | null = null;
      try {
        textarea = document.createElement('textarea');
        textarea.value = message;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        textarea.style.pointerEvents = 'none';
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      } finally {
        if (textarea && textarea.parentNode) {
          textarea.parentNode.removeChild(textarea);
        }
      }
    }

    setCopyState(ok ? 'copied' : 'failed');
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2200);
  };

  return (
    <section
      id="receipt"
      aria-labelledby="receipt-heading"
      className="relative z-10 min-h-screen px-4 pb-24 pt-24 sm:px-8 sm:pt-28"
    >
      <div className="mx-auto max-w-3xl">
        <div className="glass-card rounded-3xl p-6 sm:p-10">
          {/* Confirmation Header */}
          <div className="border-b border-gold/20 pb-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-whatsapp/40 bg-whatsapp/15 text-whatsapp">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>

            <p className="mt-4 font-body text-xs font-medium text-gold-soft sm:text-sm">
              رقم الطلب · <span className="tabular-nums">{order.orderCode}</span>
            </p>

            <h1
              id="receipt-heading"
              className="mt-2 font-display text-2xl font-black text-latte sm:text-4xl"
            >
              تم تجهيز طلبك بنجاح
            </h1>

            <p className="mx-auto mt-2.5 max-w-md font-body text-sm leading-relaxed text-latte-dim sm:text-base">
              شكراً لاختيارك نورة كوفي. اضغط على زر واتساب بالأسفل لإرسال الفاتورة الجاهزة لفريقنا وتأكيد التوصيل.
            </p>
          </div>

          {/* Itemized Invoice Breakdown */}
          <div className="py-6">
            <h2 className="font-display text-lg font-extrabold text-gold">تفاصيل العبوات</h2>

            <ul className="mt-3 divide-y divide-gold/15">
              {order.items.map((item, idx) => {
                const product = getProductById(item.productId);
                const safeFlavor = item.flavor ?? DEFAULT_FLAVOR;
                const unitPrice = getProductUnitPrice(item.productId, safeFlavor);
                return (
                  <li
                    key={`${item.productId}-${safeFlavor}-${item.grind}-${idx}`}
                    className="flex items-start justify-between gap-4 py-3"
                  >
                    <div>
                      <p className="font-display text-base font-bold text-latte">
                        {product.name} — {getFlavorLabel(safeFlavor)}{' '}
                        <span className="text-gold-soft tabular-nums">× {item.quantity}</span>
                      </p>
                      <p className="mt-0.5 font-body text-xs text-latte-dim">
                        {getGrindLabel(item.grind)}
                      </p>
                    </div>
                    <span className="font-display text-base font-bold text-latte tabular-nums">
                      {formatSdg(unitPrice * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 space-y-2.5 border-t border-gold/20 pt-4 font-body text-sm">
              <div className="flex items-center justify-between text-latte-dim">
                <span>إجمالي العبوات</span>
                <span className="font-bold text-latte tabular-nums">
                  {formatSdg(order.totals.subtotalSdg)}
                </span>
              </div>

              <div className="flex items-center justify-between text-latte-dim">
                <span>
                  {order.customer.fulfillment === 'delivery'
                    ? `التوصيل (${selectedZone?.name ?? ''})`
                    : 'الاستلام المباشر'}
                </span>
                <span className="font-bold text-gold-soft">
                  {order.customer.fulfillment === 'delivery'
                    ? DELIVERY_FEE_DEFERRED_LABEL
                    : 'مجاني'}
                </span>
              </div>

              <div className="border-t border-gold/25 pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-extrabold text-latte">
                    {order.customer.fulfillment === 'delivery' ? 'الإجمالي الحالي' : 'الإجمالي النهائي'}
                  </span>
                  <span className="font-display text-2xl font-black text-gold tabular-nums">
                    {formatSdg(order.totals.grandTotalSdg)}
                  </span>
                </div>
                {order.customer.fulfillment === 'delivery' && (
                  <p className="mt-1 text-end font-body text-xs text-latte-dim">
                    غير شامل رسوم التوصيل — تُحدد لاحقاً عبر واتساب
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Customer, Delivery & Payment Summary */}
          <div className="grid gap-4 border-t border-gold/20 py-6 font-body text-sm sm:grid-cols-2">
            <div className="rounded-2xl border border-gold/20 bg-espresso-deep/70 p-4">
              <p className="font-display text-xs font-bold text-gold-soft">بيانات الاستلام</p>
              <p className="mt-1.5 font-bold text-latte">{order.customer.customerName}</p>
              <p className="mt-1 text-latte-dim tabular-nums">{order.customer.phone}</p>
              <p className="mt-1 text-latte-dim">
                {order.customer.fulfillment === 'delivery'
                  ? `${selectedZone?.name ?? ''} — ${order.customer.address}`
                  : 'استلام مباشر من نقطة البيع'}
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-espresso-deep/70 p-4">
              <p className="font-display text-xs font-bold text-gold-soft">وسيلة الدفع</p>
              <p className="mt-1.5 font-bold text-latte">
                {order.customer.paymentMethod === 'bankak'
                  ? 'تحويل بنكي عبر بنكك'
                  : 'الدفع عند الاستلام'}
              </p>
              {order.customer.paymentMethod === 'bankak' && order.customer.bankakRef.trim() && (
                <p className="mt-1 text-latte-dim tabular-nums">
                  رقم المرجع: {order.customer.bankakRef}
                </p>
              )}
              {order.customer.notes.trim() && (
                <p className="mt-1 text-latte-dim">ملاحظات: {order.customer.notes}</p>
              )}
            </div>
          </div>

          {/* Primary WhatsApp Dispatch & Secondary Actions */}
          <div className="flex flex-col gap-3 border-t border-gold/20 pt-6 sm:flex-row">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover-whatsapp-glow inline-flex min-h-[48px] flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-whatsapp px-6 py-3 font-display text-sm font-extrabold text-espresso-deep transition-all duration-200 hover:brightness-105 active:scale-95"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>إرسال تفاصيل الطلب عبر واتساب</span>
            </a>

            <button
              type="button"
              onClick={handleCopyInvoice}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-gold/35 px-5 py-3 font-display text-sm font-bold text-latte transition-colors hover:border-gold hover:text-gold"
            >
              {copyState === 'copied' ? (
                <>
                  <Check className="h-4 w-4 text-whatsapp" aria-hidden="true" />
                  <span>تم نسخ الفاتورة</span>
                </>
              ) : copyState === 'failed' ? (
                <>
                  <Copy className="h-4 w-4 text-red-300" aria-hidden="true" />
                  <span className="text-red-200">تعذّر النسخ، استخدم واتساب</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>نسخ الفاتورة</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              onClick={onEditOrder}
              className="inline-flex min-h-[40px] items-center gap-1.5 font-body text-sm text-latte-dim transition-colors hover:text-gold"
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>تعديل الطلب</span>
            </button>

            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex min-h-[40px] items-center gap-1.5 font-body text-sm text-latte-dim transition-colors hover:text-gold"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>العودة للمتجر</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
