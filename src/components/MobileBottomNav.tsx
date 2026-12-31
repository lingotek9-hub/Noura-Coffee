import { Compass, Home, ShoppingBag, Store } from 'lucide-react';
import { formatSdg, type AppView } from '../utils/storeLogic';

interface MobileBottomNavProps {
  activeView: AppView;
  activeSection: string;
  cartCount: number;
  cartSubtotalSdg: number;
  onNavigateSection: (sectionId: string) => void;
  onOpenCart: () => void;
}

export default function MobileBottomNav({
  activeView,
  activeSection,
  cartCount,
  cartSubtotalSdg,
  onNavigateSection,
  onOpenCart,
}: MobileBottomNavProps) {
  const isHomeActive = activeView === 'storefront' && activeSection === 'hero';
  const isStoreActive =
    activeView === 'storefront' && (activeSection === 'store' || activeSection === 'trust');
  const isRitualActive = activeView === 'storefront' && activeSection === 'ritual';
  const isCartActive = activeView === 'checkout' || activeView === 'receipt';

  return (
    <nav
      aria-label="تنقل الهاتف السريع"
      className="mobile-dock pb-safe fixed inset-x-0 bottom-0 z-30 pt-1.5 sm:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 items-center px-2">
        <button
          type="button"
          onClick={() => onNavigateSection('hero')}
          aria-current={isHomeActive ? 'page' : undefined}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:scale-95 ${
            isHomeActive ? 'text-gold' : 'text-latte-dim'
          }`}
        >
          <Home className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap font-display text-[11px] font-bold">الرئيسية</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('store')}
          aria-current={isStoreActive ? 'page' : undefined}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:scale-95 ${
            isStoreActive ? 'text-gold' : 'text-latte-dim'
          }`}
        >
          <Store className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap font-display text-[11px] font-bold">المتجر</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('ritual')}
          aria-current={isRitualActive ? 'page' : undefined}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:scale-95 ${
            isRitualActive ? 'text-gold' : 'text-latte-dim'
          }`}
        >
          <Compass className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap font-display text-[11px] font-bold">المستشار</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          aria-label={
            cartCount > 0
              ? `سلة الطلب، ${cartCount} عبوات بقيمة ${formatSdg(cartSubtotalSdg)}`
              : 'فتح سلة الطلب'
          }
          className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:scale-95 ${
            cartCount > 0 || isCartActive
              ? 'bg-gold/12 text-gold'
              : 'text-latte-dim'
          }`}
        >
          <span className="relative inline-flex">
            <ShoppingBag className="h-5 w-5 shrink-0" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -end-2.5 -top-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 font-display text-[10px] font-black text-espresso-deep tabular-nums">
                {cartCount}
              </span>
            )}
          </span>
          <span className="whitespace-nowrap font-display text-[11px] font-bold tabular-nums">
            {cartCount > 0 ? formatSdg(cartSubtotalSdg).replace(' ج.س', '') : 'السلة'}
          </span>
        </button>
      </div>
    </nav>
  );
}
