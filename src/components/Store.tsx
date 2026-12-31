import { useState } from 'react';
import { PRODUCTS, type FlavorId, type ProductItem } from '../utils/storeLogic';
import ProductCard from './ProductCard';

interface StoreProps {
  onOrderNow: (productId: ProductItem['id'], flavor: FlavorId) => void;
  onAddToOrder: (productId: ProductItem['id'], flavor: FlavorId) => void;
}

type SizeFilter = 'all' | ProductItem['id'];

const SIZE_TABS: readonly { id: SizeFilter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: '200g', label: '200 جم' },
  { id: '100g', label: '100 جم' },
  { id: '50g', label: '50 جم' },
];

export default function Store({ onOrderNow, onAddToOrder }: StoreProps) {
  const [sizeFilter, setSizeFilter] = useState<SizeFilter>('all');

  const visibleProducts =
    sizeFilter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.id === sizeFilter);

  return (
    <section id="store" className="relative px-4 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl text-center">
        <p className="font-body text-xs font-medium tracking-wider text-gold-soft sm:text-sm">
          متجر نورة كوفي · محمصة حديثة بروحٍ أصيلة
        </p>

        <h2 className="mt-2.5 text-balance font-display text-[1.75rem] font-extrabold text-latte sm:mt-3 sm:text-5xl">
          اختر عبوتك ونكهتك المفضلة
        </h2>

        <p className="mx-auto mt-3 max-w-2xl font-body text-sm leading-relaxed text-latte-dim sm:mt-4 sm:text-lg">
          حدّد الحجم والنكهة مباشرة داخل كل بطاقة — سادة (موية وبن) أو بالبهارات السودانية الأصيلة — ثم انتقل لإتمام طلبك.
        </p>

        {/* Sleek Thumb-Friendly Mobile Size Filter Bar */}
        <div
          role="tablist"
          aria-label="تصفية حسب حجم العبوة"
          className="no-scrollbar mx-auto mt-6 grid w-full max-w-sm grid-cols-4 gap-1 rounded-2xl border border-gold/25 bg-espresso-deep/85 p-1 sm:hidden"
        >
          {SIZE_TABS.map((tab) => {
            const active = sizeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSizeFilter(tab.id)}
                className={`min-h-[42px] whitespace-nowrap rounded-xl px-2 font-display text-xs font-extrabold transition-all duration-150 tabular-nums ${
                  active
                    ? 'bg-gradient-to-l from-gold-soft to-gold text-espresso-deep shadow-sm'
                    : 'text-latte-dim hover:text-latte'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Mobile filtered stack / Tablet-Desktop always full grid */}
        <div className="mt-6 grid items-stretch gap-5 sm:mt-14 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {PRODUCTS.map((product) => {
            const hiddenOnMobile =
              sizeFilter !== 'all' && !visibleProducts.some((p) => p.id === product.id);
            return (
              <div key={product.id} className={hiddenOnMobile ? 'hidden sm:block' : 'block'}>
                <ProductCard
                  product={product}
                  onOrderNow={onOrderNow}
                  onAddToOrder={onAddToOrder}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
