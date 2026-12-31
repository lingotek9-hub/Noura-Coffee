import { useEffect, useRef, useState } from 'react';
import { Check, Plus, ShoppingBag } from 'lucide-react';
import {
  DEFAULT_FLAVOR,
  FLAVORS,
  formatSdg,
  getFlavorById,
  getFlavorSurcharge,
  getProductUnitPrice,
  type FlavorId,
  type ProductItem,
} from '../utils/storeLogic';

interface ProductCardProps {
  product: ProductItem;
  onOrderNow: (productId: ProductItem['id'], flavor: FlavorId) => void;
  onAddToOrder: (productId: ProductItem['id'], flavor: FlavorId) => void;
}

export default function ProductCard({
  product,
  onOrderNow,
  onAddToOrder,
}: ProductCardProps) {
  const [selectedFlavor, setSelectedFlavor] = useState<FlavorId>(DEFAULT_FLAVOR);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const activeFlavor = getFlavorById(selectedFlavor);
  const unitPrice = getProductUnitPrice(product.id, selectedFlavor);
  const spiceSurcharge = getFlavorSurcharge(product.id, selectedFlavor);

  const handleAdd = () => {
    onAddToOrder(product.id, selectedFlavor);
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1400);
  };

  const isFeatured = product.id === '200g';

  return (
    <article
      className={`${
        isFeatured ? 'glass-card-featured' : 'glass-card'
      } flex h-full flex-col justify-between rounded-3xl px-5 py-7 text-center transition-transform duration-200 sm:px-7 sm:py-8 lg:hover:-translate-y-1.5 lg:hover:border-gold/65`}
    >
      <div className="flex flex-col items-center">
        <p className="font-body text-xs font-medium text-gold-soft">{product.usageTag}</p>

        <h3 className="mt-2.5 font-display text-2xl font-extrabold text-latte">{product.name}</h3>

        {/* Dynamic Price Display */}
        <div className="mt-4 w-full border-y border-gold/15 py-3.5">
          <p
            data-testid={`product-price-${product.id}`}
            className="font-display text-3xl font-black text-gold tabular-nums"
          >
            {formatSdg(unitPrice)}
          </p>
          <p className="mt-1 min-h-[18px] font-body text-xs text-latte-dim tabular-nums">
            {spiceSurcharge > 0
              ? `بإضافة رمزية ${formatSdg(spiceSurcharge)} للبهارات المختارة`
              : 'بن نقي بدون إضافات · السعر الأساسي'}
          </p>
        </div>

        <p className="mt-3.5 font-body text-sm font-medium leading-relaxed text-latte/95 sm:text-base">
          {product.description}
        </p>

        {/* Interactive 2x2 Touch-First Flavor Selector */}
        <div className="mt-5 w-full text-start">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-display text-xs font-bold text-gold-soft">
              اختر النكهة:
            </span>
            <span className="font-body text-xs text-latte-dim">{activeFlavor.label}</span>
          </div>

          <div
            role="group"
            aria-label={`نكهات ${product.name}`}
            className="grid grid-cols-2 gap-2"
          >
            {FLAVORS.map((flavor) => {
              const isSelected = selectedFlavor === flavor.id;
              return (
                <button
                  key={flavor.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedFlavor(flavor.id)}
                  className={`flex min-h-[58px] flex-col items-center justify-center rounded-2xl border px-2.5 py-2 text-center transition-all duration-150 active:scale-[0.97] ${
                    isSelected
                      ? 'border-gold bg-gold/20 text-gold shadow-[inset_0_1px_0_rgba(232,200,116,0.28)]'
                      : 'border-gold/20 bg-espresso-deep/65 text-latte-dim hover:border-gold/45 hover:text-latte'
                  }`}
                >
                  <span className="flex items-center gap-1 font-display text-xs font-extrabold sm:text-sm">
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />}
                    <span>{flavor.name}</span>
                  </span>
                  <span
                    className={`mt-0.5 font-body text-[11px] leading-tight tabular-nums ${
                      isSelected ? 'text-gold-soft' : 'text-latte-dim/75'
                    }`}
                  >
                    {flavor.id === 'plain' ? (
                      '(موية وبن)'
                    ) : (
                      <>
                        {flavor.id === 'ginger' ? `(${flavor.subtitle})` : flavor.subtitle}{' '}
                        <span aria-hidden="true">·</span>{' '}
                        <span dir="ltr" className="inline-block">
                          +1,000
                        </span>
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Flavor Tasting Description */}
          <p
            data-testid={`product-tasting-${product.id}`}
            className="mt-3 min-h-[44px] border-t border-gold/15 pt-2.5 text-center font-body text-xs leading-relaxed text-latte-dim"
          >
            {activeFlavor.tastingNote}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => onOrderNow(product.id, selectedFlavor)}
          className="shadow-gold-glow inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-l from-gold-soft to-gold px-6 py-3 font-display text-sm font-extrabold text-espresso-deep transition-all duration-200 hover:brightness-110 active:scale-95"
        >
          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>اطلب {activeFlavor.name} الآن</span>
        </button>

        <button
          type="button"
          onClick={handleAdd}
          aria-label={`أضف ${product.name} بنكهة ${activeFlavor.label} إلى الطلب`}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-gold/30 bg-espresso-deep/45 px-5 py-2 font-display text-xs font-bold text-latte transition-colors duration-200 hover:border-gold hover:text-gold active:scale-[0.98]"
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5 text-whatsapp" aria-hidden="true" />
              <span>تمت الإضافة ({activeFlavor.name})</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>أضف للطلب</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
