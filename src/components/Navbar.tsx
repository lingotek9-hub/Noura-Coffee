import { ShoppingBag } from 'lucide-react';
import { ASSETS, type AppView } from '../utils/storeLogic';

interface NavbarProps {
  activeView: AppView;
  cartCount: number;
  onNavigateSection: (sectionId: string) => void;
  onOpenCheckout: () => void;
}

const NAV_LINKS = [
  { id: 'hero', label: 'الرئيسية' },
  { id: 'experience', label: 'قصتنا' },
  { id: 'store', label: 'المتجر' },
  { id: 'ritual', label: 'مستشار القهوة' },
  { id: 'faq', label: 'الأسئلة' },
] as const;

export default function Navbar({
  activeView,
  cartCount,
  onNavigateSection,
  onOpenCheckout,
}: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 px-4 pt-3 sm:px-8 sm:pt-4">
      <nav
        aria-label="التنقل الرئيسي"
        className="glass-nav mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full px-4 py-2 sm:gap-8 sm:px-6"
      >
        {/* Zone 1: Brand Mark */}
        <button
          type="button"
          onClick={() => onNavigateSection('hero')}
          className="flex min-h-[40px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-1 transition-opacity hover:opacity-90"
          aria-label="نورة كوفي، العودة إلى الرئيسية"
        >
          <img
            src={ASSETS.logo}
            alt="شعار نورة كوفي"
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-full object-contain"
          />
          <span className="font-display text-base font-extrabold tracking-wide text-latte sm:text-lg">
            نورة كوفي
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <div className="hidden items-center gap-7 sm:flex">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigateSection(link.id)}
              className="relative min-h-[40px] shrink-0 whitespace-nowrap px-1 font-body text-sm font-medium text-latte-dim transition-colors duration-200 hover:text-gold after:absolute after:inset-x-1 after:bottom-1.5 after:h-px after:origin-center after:scale-x-0 after:bg-gold after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* Zone 3: Single Primary Action (Order / Checkout Button) */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onOpenCheckout}
            aria-label={
              cartCount > 0
                ? `عرض الطلب، ${cartCount} عبوات في الطلب`
                : 'الانتقال إلى صفحة الطلب'
            }
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 font-display text-xs font-bold transition-all duration-200 active:scale-95 sm:px-5 sm:text-sm ${
              activeView === 'checkout'
                ? 'border border-gold bg-gold/20 text-gold'
                : 'shadow-gold-glow bg-gradient-to-l from-gold-soft to-gold text-espresso-deep hover:brightness-105'
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>الطلب</span>
            {cartCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-espresso-deep px-1.5 text-xs font-extrabold text-gold tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}
