/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import CoffeeSceneCanvas from './three/CoffeeSceneCanvas';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Experience from './components/Experience';
import Store from './components/Store';
import RitualStudio from './components/RitualStudio';
import TrustSection from './components/TrustSection';
import FaqSection from './components/FaqSection';
import Footer from './components/Footer';
import CheckoutView from './components/CheckoutView';
import ReceiptView from './components/ReceiptView';
import CartDrawer, { type CartToastState } from './components/CartDrawer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import MobileBottomNav from './components/MobileBottomNav';
import {
  DEFAULT_FLAVOR,
  INITIAL_CHECKOUT_FORM,
  addOrIncrementCartItem,
  calculateOrderTotals,
  generateOrderCode,
  getProductUnitPrice,
  type AppView,
  type CheckoutFormState,
  type ConfirmedOrder,
  type FlavorId,
  type GrindOptionId,
  type OrderCartItem,
  type ProductItem,
} from './utils/storeLogic';

const LEGACY_STORAGE_KEYS = [
  'noura_coffee_cart_v1',
  'noura_coffee_form_v1',
  'noura_coffee_last_order_v1',
] as const;

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [cartItems, setCartItems] = useState<OrderCartItem[]>([]);
  const [checkoutForm, setCheckoutForm] = useState<CheckoutFormState>(INITIAL_CHECKOUT_FORM);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [cartToast, setCartToast] = useState<CartToastState | null>(null);
  const [activeSection, setActiveSection] = useState<string>('hero');

  // Reset legacy saved state, hash, and scroll offset on every page load/refresh
  useEffect(() => {
    try {
      LEGACY_STORAGE_KEYS.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // Ignore storage access errors
    }

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    if (window.location.hash && window.location.hash !== '#') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (!cartToast) return;
    const timer = window.setTimeout(() => {
      setCartToast(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [cartToast]);

  useEffect(() => {
    const onHashChange = () => {
      setIsCartDrawerOpen(false);
      const hash = window.location.hash;
      if (hash === '#checkout') setActiveView('checkout');
      else if (hash === '#receipt' && confirmedOrder) setActiveView('receipt');
      else setActiveView('storefront');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [confirmedOrder]);

  useEffect(() => {
    if (activeView !== 'storefront' || typeof IntersectionObserver === 'undefined') return;
    const sectionIds = ['hero', 'experience', 'store', 'ritual', 'trust', 'faq'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { threshold: [0.25, 0.5, 0.75], rootMargin: '-12% 0px -30% 0px' }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [activeView]);

  const navigateView = (view: AppView) => {
    setIsCartDrawerOpen(false);
    setActiveView(view);
    const nextHash = view === 'checkout' ? '#checkout' : view === 'receipt' ? '#receipt' : '#';
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (sectionId: string) => {
    setIsCartDrawerOpen(false);
    if (activeView !== 'storefront') {
      setActiveView('storefront');
      window.history.pushState(null, '', '#');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOrderNow = (
    productId: ProductItem['id'],
    flavor: FlavorId = DEFAULT_FLAVOR,
    grind: GrindOptionId = 'jebena_fine'
  ) => {
    setCartItems((prev) => addOrIncrementCartItem(prev, productId, flavor, grind));
    navigateView('checkout');
  };

  const handleAddToOrder = (
    productId: ProductItem['id'],
    flavor: FlavorId = DEFAULT_FLAVOR,
    grind: GrindOptionId = 'jebena_fine'
  ) => {
    setCartItems((prev) => addOrIncrementCartItem(prev, productId, flavor, grind));
    setCartToast({
      productId,
      flavor,
      timestamp: Date.now(),
    });
  };

  const handleUpdateQuantity = (index: number, nextQuantity: number) => {
    setCartItems((prev) => {
      if (nextQuantity <= 0) {
        return prev.filter((_, idx) => idx !== index);
      }
      return prev.map((item, idx) =>
        idx === index ? { ...item, quantity: Math.min(99, nextQuantity) } : item
      );
    });
  };

  const handleUpdateFlavor = (index: number, nextFlavor: FlavorId) => {
    setCartItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, flavor: nextFlavor } : item))
    );
  };

  const handleUpdateGrind = (index: number, nextGrind: GrindOptionId) => {
    setCartItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, grind: nextGrind } : item))
    );
  };

  const handleRemoveItem = (index: number) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleFormChange = (patch: Partial<CheckoutFormState>) => {
    setCheckoutForm((prev) => ({ ...prev, ...patch }));
  };

  const handleSubmitOrder = () => {
    const totals = calculateOrderTotals(
      cartItems,
      checkoutForm.fulfillment,
      checkoutForm.zoneId
    );
    const nextOrder: ConfirmedOrder = {
      orderCode: generateOrderCode(),
      createdAtIso: new Date().toISOString(),
      items: cartItems.filter((item) => item.quantity > 0),
      totals,
      customer: { ...checkoutForm },
    };
    setConfirmedOrder(nextOrder);
    navigateView('receipt');
  };

  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotalSdg = cartItems.reduce(
    (sum, item) => sum + getProductUnitPrice(item.productId, item.flavor ?? DEFAULT_FLAVOR) * item.quantity,
    0
  );

  return (
    <div className="bg-espresso-fade relative min-h-screen overflow-x-clip">
      <CoffeeSceneCanvas dimmed={activeView !== 'storefront'} />

      <Navbar
        activeView={activeView}
        cartCount={totalItemsCount}
        onNavigateSection={handleNavigateSection}
        onOpenCheckout={() => {
          if (activeView === 'storefront') {
            setIsCartDrawerOpen(true);
          } else {
            navigateView('checkout');
          }
        }}
      />

      <main className="relative z-10">
        {activeView === 'storefront' && (
          <>
            <Hero />
            <Experience />
            <Store
              onOrderNow={(productId, flavor) => handleOrderNow(productId, flavor, 'jebena_fine')}
              onAddToOrder={(productId, flavor) =>
                handleAddToOrder(productId, flavor, 'jebena_fine')
              }
            />
            <RitualStudio
              onAddRecommendation={handleAddToOrder}
              onOrderRecommendation={handleOrderNow}
            />
            <TrustSection onStartOrder={() => handleNavigateSection('store')} />
            <FaqSection />
          </>
        )}

        {activeView === 'checkout' && (
          <CheckoutView
            items={cartItems}
            form={checkoutForm}
            onUpdateQuantity={handleUpdateQuantity}
            onUpdateFlavor={handleUpdateFlavor}
            onUpdateGrind={handleUpdateGrind}
            onRemoveItem={handleRemoveItem}
            onQuickAddProduct={(productId) => handleAddToOrder(productId, DEFAULT_FLAVOR)}
            onFormChange={handleFormChange}
            onSubmitOrder={handleSubmitOrder}
            onBackToStore={() => navigateView('storefront')}
          />
        )}

        {activeView === 'receipt' && confirmedOrder && (
          <ReceiptView
            order={confirmedOrder}
            onEditOrder={() => navigateView('checkout')}
            onBackToStore={() => navigateView('storefront')}
          />
        )}

        {activeView === 'receipt' && !confirmedOrder && (
          <CheckoutView
            items={cartItems}
            form={checkoutForm}
            onUpdateQuantity={handleUpdateQuantity}
            onUpdateFlavor={handleUpdateFlavor}
            onUpdateGrind={handleUpdateGrind}
            onRemoveItem={handleRemoveItem}
            onQuickAddProduct={(productId) => handleAddToOrder(productId, DEFAULT_FLAVOR)}
            onFormChange={handleFormChange}
            onSubmitOrder={handleSubmitOrder}
            onBackToStore={() => navigateView('storefront')}
          />
        )}
      </main>

      <div className="relative z-10">
        <Footer />
      </div>

      <CartDrawer
        isOpen={isCartDrawerOpen}
        items={cartItems}
        toast={cartToast}
        showMobileBar={activeView === 'storefront'}
        onCloseDrawer={() => setIsCartDrawerOpen(false)}
        onOpenDrawer={() => setIsCartDrawerOpen(true)}
        onDismissToast={() => setCartToast(null)}
        onProceedToCheckout={() => navigateView('checkout')}
        onUpdateQuantity={handleUpdateQuantity}
        onUpdateFlavor={handleUpdateFlavor}
        onUpdateGrind={handleUpdateGrind}
        onRemoveItem={handleRemoveItem}
        onQuickAddProduct={(productId) => handleAddToOrder(productId, DEFAULT_FLAVOR)}
      />

      {!isCartDrawerOpen && (
        <FloatingWhatsApp
          elevatedOnMobile={activeView === 'storefront' && totalItemsCount > 0}
        />
      )}

      {!isCartDrawerOpen && (
        <MobileBottomNav
          activeView={activeView}
          activeSection={activeSection}
          cartCount={totalItemsCount}
          cartSubtotalSdg={cartSubtotalSdg}
          onNavigateSection={handleNavigateSection}
          onOpenCart={() => {
            if (activeView === 'storefront') {
              setIsCartDrawerOpen(true);
            } else {
              navigateView('checkout');
            }
          }}
        />
      )}
    </div>
  );
}

