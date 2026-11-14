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
import {
  DEFAULT_FLAVOR,
  INITIAL_CHECKOUT_FORM,
  addOrIncrementCartItem,
  calculateOrderTotals,
  generateOrderCode,
  getZoneById,
  normalizeCartItems,
  type AppView,
  type CheckoutFormState,
  type ConfirmedOrder,
  type FlavorId,
  type GrindOptionId,
  type OrderCartItem,
  type ProductItem,
} from './utils/storeLogic';

const STORAGE_CART_KEY = 'noura_coffee_cart_v1';
const STORAGE_FORM_KEY = 'noura_coffee_form_v1';
const STORAGE_LAST_ORDER_KEY = 'noura_coffee_last_order_v1';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(() => {
    const hash = window.location.hash;
    if (hash === '#checkout') return 'checkout';
    if (hash === '#receipt') return 'receipt';
    return 'storefront';
  });

  const [cartItems, setCartItems] = useState<OrderCartItem[]>(() =>
    normalizeCartItems(readStoredJson<Partial<OrderCartItem>[]>(STORAGE_CART_KEY, []))
  );

  const [checkoutForm, setCheckoutForm] = useState<CheckoutFormState>(() => {
    const stored = readStoredJson<CheckoutFormState>(STORAGE_FORM_KEY, INITIAL_CHECKOUT_FORM);
    const validZone = getZoneById(stored.zoneId) ? stored.zoneId : INITIAL_CHECKOUT_FORM.zoneId;
    return { ...INITIAL_CHECKOUT_FORM, ...stored, zoneId: validZone };
  });

  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(() => {
    const stored = readStoredJson<ConfirmedOrder | null>(STORAGE_LAST_ORDER_KEY, null);
    if (!stored) return null;
    return {
      ...stored,
      items: normalizeCartItems(stored.items),
    };
  });

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [cartToast, setCartToast] = useState<CartToastState | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_FORM_KEY, JSON.stringify(checkoutForm));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkoutForm]);

  useEffect(() => {
    if (!cartToast) return;
    const timer = window.setTimeout(() => {
      setCartToast(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [cartToast]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#checkout') setActiveView('checkout');
      else if (hash === '#receipt' && confirmedOrder) setActiveView('receipt');
      else setActiveView('storefront');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [confirmedOrder]);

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
    try {
      window.localStorage.setItem(STORAGE_LAST_ORDER_KEY, JSON.stringify(nextOrder));
    } catch {
      // Ignore storage quota errors
    }
    navigateView('receipt');
  };

  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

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
    </div>
  );
}

