import { useEffect } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  DEFAULT_FLAVOR,
  DELIVERY_FEE_DEFERRED_LABEL,
  FLAVORS,
  GRIND_OPTIONS,
  PRODUCTS,
  formatSdg,
  getFlavorLabel,
  getProductById,
  getProductUnitPrice,
  type FlavorId,
  type GrindOptionId,
  type OrderCartItem,
  type ProductItem,
} from '../utils/storeLogic';

export interface CartToastState {
  productId: ProductItem['id'];
  flavor: FlavorId;
  timestamp: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: OrderCartItem[];
  toast: CartToastState | null;
  showMobileBar: boolean;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
  onDismissToast: () => void;
  onProceedToCheckout: () => void;
  onUpdateQuantity: (index: number, nextQuantity: number) => void;
  onUpdateFlavor: (index: number, nextFlavor: FlavorId) => void;
  onUpdateGrind: (index: number, nextGrind: GrindOptionId) => void;
  onRemoveItem: (index: number) => void;
  onQuickAddProduct: (productId: ProductItem['id']) => void;
}

export default function CartDrawer({
  isOpen,
  items,
  toast,
  showMobileBar,
  onCloseDrawer,
  onOpenDrawer,
  onDismissToast,
  onProceedToCheckout,
  onUpdateQuantity,
  onUpdateFlavor,
  onUpdateGrind,
  onRemoveItem,
  onQuickAddProduct,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCloseDrawer]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalSdg = items.reduce((sum, item) => {
    const unitPrice = getProductUnitPrice(item.productId, item.flavor ?? DEFAULT_FLAVOR);
    return sum + unitPrice * item.quantity;
  }, 0);

  const toastProduct = toast ? getProductById(toast.productId) : null;
  const toastFlavorLabel = toast ? getFlavorLabel(toast.flavor) : '';

  return (
    <>
      {/* Instant Confirmation Toast */}
      {toast && toastProduct && !isOpen && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed start-4 z-40 max-w-sm transition-all duration-200 sm:start-6 ${
            showMobileBar && totalCount > 0 ? 'bottom-20 sm:bottom-6' : 'bottom-5 sm:bottom-6'
          }`}
        >
          <div className="glass-card-featured flex items-center gap-3 rounded-2xl px-4 py-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-whatsapp" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-xs font-bold text-latte">
                تمت الإضافة إلى سلة طلبك
              </p>
              <p className="truncate font-body text-xs text-gold-soft">
                {toastProduct.name} · {toastFlavorLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onDismissToast();
                onOpenDrawer();
              }}
              className="min-h-[36px] shrink-0 whitespace-nowrap rounded-lg bg-gold/20 px-3 py-1.5 font-display text-xs font-bold text-gold transition-colors hover:bg-gold hover:text-espresso-deep"
            >
              عرض السلة
            </button>
            <button
              type="button"
              onClick={onDismissToast}
              aria-label="إغلاق الإشعار"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-latte-dim transition-colors hover:text-latte"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Compact Mobile Bottom Order Bar (<= 52px height to stay well within 15% mobile sticky cap) */}
      {showMobileBar && totalCount > 0 && !isOpen && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/30 bg-espresso-deep/95 px-4 py-2 sm:hidden">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <button
              type="button"
              onClick={onOpenDrawer}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold/20 font-display text-xs font-extrabold text-gold tabular-nums">
                {totalCount}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-xs font-bold text-latte">
                  سلة الطلب · <span className="text-gold tabular-nums">{formatSdg(subtotalSdg)}</span>
                </p>
                <p className="truncate font-body text-[11px] text-latte-dim">
                  اضغط لمراجعة العبوات أو إتمام الطلب
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-l from-gold-soft to-gold px-3.5 py-1.5 font-display text-xs font-extrabold text-espresso-deep"
            >
              <span>إتمام الطلب</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Slide-Over RTL Cart Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="سلة طلب نورة كوفي"
        >
          {/* Dimmed Scrim without backdrop-filter over WebGL */}
          <div
            onClick={onCloseDrawer}
            aria-hidden="true"
            className="fixed inset-0 bg-black/75 transition-opacity"
          />

          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-s border-gold/30 bg-espresso-deep text-latte shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-gold/20 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-gold" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-extrabold text-latte">
                    سلة طلبك
                  </h2>
                  <p className="font-body text-xs text-latte-dim">
                    {totalCount > 0
                      ? `${totalCount} عبوات جاهزة للتجهيز والتحميص الطازج`
                      : 'اختر عبوتك ونكهتك المفضلة للبدء'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="إغلاق السلة"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-gold/25 bg-espresso-light/70 text-latte-dim transition-colors hover:border-gold hover:text-gold"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-8 text-center">
                  <ShoppingBag className="h-12 w-12 text-gold/50" aria-hidden="true" />
                  <p className="mt-3 font-display text-base font-bold text-latte">
                    سلة طلبك فارغة حالياً
                  </p>
                  <p className="mt-1 max-w-xs font-body text-sm text-latte-dim">
                    أضف إحدى عبوات نورة كوفي بضغطة واحدة أو استخدم مستشار القهوة لاختيار التوليفة الأنسب لك.
                  </p>

                  <div className="mt-6 flex w-full flex-col gap-2.5">
                    {PRODUCTS.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => onQuickAddProduct(product.id)}
                        className="flex min-h-[46px] w-full items-center justify-between rounded-xl border border-gold/25 bg-espresso-light/60 px-4 py-2.5 transition-colors hover:border-gold hover:bg-gold/10"
                      >
                        <span className="font-display text-sm font-bold text-latte">
                          + {product.name} · سادة
                        </span>
                        <span className="font-display text-sm font-bold text-gold tabular-nums">
                          {formatSdg(product.priceSdg)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {items.map((item, index) => {
                    const product = getProductById(item.productId);
                    const currentFlavor = item.flavor ?? DEFAULT_FLAVOR;
                    const unitPrice = getProductUnitPrice(item.productId, currentFlavor);
                    const lineTotal = unitPrice * item.quantity;

                    return (
                      <div
                        key={`${item.productId}-${currentFlavor}-${item.grind}-${index}`}
                        className="rounded-2xl border border-gold/20 bg-espresso-light/55 p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-sm font-extrabold text-latte">
                              {product.name}
                            </p>
                            <p className="mt-0.5 font-body text-xs text-gold-soft">
                              {getFlavorLabel(currentFlavor)} · {formatSdg(unitPrice)} للعبوة
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(index)}
                            aria-label={`حذف ${product.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-latte-dim transition-colors hover:bg-red-950/50 hover:text-red-300"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        {/* Full-Width Flavor & Grind Selectors to prevent clipping */}
                        <div className="mt-3 grid grid-cols-1 gap-2">
                          <div>
                            <label
                              htmlFor={`drawer-flavor-${index}`}
                              className="mb-1 block font-body text-[11px] text-latte-dim"
                            >
                              النكهة
                            </label>
                            <select
                              id={`drawer-flavor-${index}`}
                              value={currentFlavor}
                              onChange={(e) => onUpdateFlavor(index, e.target.value as FlavorId)}
                              className="min-h-[38px] w-full rounded-lg border border-gold/25 bg-espresso-deep/90 px-2.5 py-1.5 font-body text-xs text-latte focus:border-gold focus:outline-none"
                            >
                              {FLAVORS.map((flavorOpt) => (
                                <option
                                  key={flavorOpt.id}
                                  value={flavorOpt.id}
                                  className="bg-espresso text-latte"
                                >
                                  {flavorOpt.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor={`drawer-grind-${index}`}
                              className="mb-1 block font-body text-[11px] text-latte-dim"
                            >
                              درجة الطحن
                            </label>
                            <select
                              id={`drawer-grind-${index}`}
                              value={item.grind}
                              onChange={(e) =>
                                onUpdateGrind(index, e.target.value as GrindOptionId)
                              }
                              className="min-h-[38px] w-full rounded-lg border border-gold/25 bg-espresso-deep/90 px-2.5 py-1.5 font-body text-xs text-latte focus:border-gold focus:outline-none"
                            >
                              {GRIND_OPTIONS.map((grindOpt) => (
                                <option
                                  key={grindOpt.id}
                                  value={grindOpt.id}
                                  className="bg-espresso text-latte"
                                >
                                  {grindOpt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Quantity Stepper & Line Total */}
                        <div className="mt-3 flex items-center justify-between border-t border-gold/15 pt-2.5">
                          <div className="inline-flex items-center rounded-lg border border-gold/25 bg-espresso-deep/80 p-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                              aria-label="تقليل الكمية"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-latte transition-colors hover:bg-gold/15 hover:text-gold"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-[30px] text-center font-display text-xs font-extrabold text-latte tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                              aria-label="زيادة الكمية"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-latte transition-colors hover:bg-gold/15 hover:text-gold"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <p className="font-display text-sm font-extrabold text-gold tabular-nums">
                            {formatSdg(lineTotal)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="border-t border-gold/20 bg-espresso/95 px-5 py-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between font-body text-latte-dim">
                  <span>إجمالي العبوات ({totalCount})</span>
                  <span className="font-display font-bold text-latte tabular-nums">
                    {formatSdg(subtotalSdg)}
                  </span>
                </div>
                <div className="flex items-center justify-between font-body text-xs text-latte-dim">
                  <span>رسوم التوصيل</span>
                  <span className="font-display font-bold text-gold-soft">
                    {DELIVERY_FEE_DEFERRED_LABEL}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  disabled={items.length === 0}
                  onClick={() => {
                    onCloseDrawer();
                    onProceedToCheckout();
                  }}
                  className="shadow-gold-glow inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-l from-gold-soft via-gold to-caramel px-5 py-3 font-display text-sm font-extrabold text-espresso-deep transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>المتابعة لإتمام الطلب</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onCloseDrawer}
                  className="inline-flex min-h-[42px] w-full items-center justify-center whitespace-nowrap rounded-xl border border-gold/25 bg-espresso-light/50 px-4 py-2 font-body text-xs font-bold text-latte-dim transition-colors hover:border-gold hover:text-latte"
                >
                  مواصلة تصفح المتجر
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
