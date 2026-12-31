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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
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
      {/* Instant Confirmation Toast positioned cleanly above MobileBottomNav */}
      {toast && toastProduct && !isOpen && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed inset-x-3 z-40 mx-auto max-w-sm transition-all duration-200 sm:inset-x-auto sm:start-6 ${
            showMobileBar ? 'top-[66px] sm:bottom-6 sm:top-auto' : 'top-[66px] sm:bottom-6 sm:top-auto'
          }`}
        >
          <div className="flex items-center gap-3 rounded-2xl border border-gold/55 bg-espresso-deep px-4 py-3 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.92)]">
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
              className="min-h-[38px] shrink-0 whitespace-nowrap rounded-lg bg-gold/20 px-3 py-1.5 font-display text-xs font-bold text-gold transition-colors hover:bg-gold hover:text-espresso-deep"
            >
              عرض السلة
            </button>
            <button
              type="button"
              onClick={onDismissToast}
              aria-label="إغلاق الإشعار"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-latte-dim transition-colors hover:text-latte"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet / Desktop Slide-Over RTL Cart Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-stretch sm:justify-end"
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

          <aside className="animate-sheet-up relative z-10 flex max-h-[86dvh] w-full flex-col rounded-t-[28px] border-t border-gold/35 bg-espresso-deep text-latte shadow-2xl sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:border-s sm:border-t-0 sm:border-gold/30">
            {/* Mobile Sheet Grab Handle */}
            <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-gold/40" />
            </div>

            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-gold/20 px-5 py-3.5 sm:py-4">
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
            <div className="pb-safe-lg border-t border-gold/20 bg-espresso/95 px-5 pt-4 sm:pb-4">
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
