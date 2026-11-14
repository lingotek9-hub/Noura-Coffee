import { PRODUCTS, type FlavorId, type ProductItem } from '../utils/storeLogic';
import ProductCard from './ProductCard';

interface StoreProps {
  onOrderNow: (productId: ProductItem['id'], flavor: FlavorId) => void;
  onAddToOrder: (productId: ProductItem['id'], flavor: FlavorId) => void;
}

export default function Store({ onOrderNow, onAddToOrder }: StoreProps) {
  return (
    <section id="store" className="relative px-5 py-24 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl text-center">
        <p className="font-body text-xs font-medium tracking-wider text-gold-soft sm:text-sm">
          متجر نورة كوفي · محمصة حديثة بروحٍ أصيلة
        </p>

        <h2 className="mt-3 text-balance font-display text-3xl font-extrabold text-latte sm:text-5xl">
          اختر عبوتك ونكهتك المفضلة
        </h2>

        <p className="mx-auto mt-4 max-w-2xl font-body text-base leading-relaxed text-latte-dim sm:text-lg">
          حدّد الحجم والنكهة مباشرة داخل كل بطاقة — سادة (موية وبن) أو بالبهارات السودانية الأصيلة — ثم انتقل لإتمام طلبك.
        </p>

        <div className="mt-14 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOrderNow={onOrderNow}
              onAddToOrder={onAddToOrder}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
