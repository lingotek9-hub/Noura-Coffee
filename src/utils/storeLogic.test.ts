import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DELIVERY_FEE_DEFERRED_LABEL,
  DELIVERY_ZONES,
  FAQ_ITEMS,
  FLAVORS,
  INITIAL_CHECKOUT_FORM,
  JEBENA_BREW_STAGES,
  PRODUCTS,
  WHATSAPP_NUMBER,
  addOrIncrementCartItem,
  buildDetailedWhatsAppOrderUrl,
  buildWhatsAppInquiryUrl,
  buildWhatsAppOrderUrl,
  calculateJebenaRecipe,
  calculateOrderTotals,
  clamp01,
  computeScrollChoreography,
  formatSdg,
  getProductUnitPrice,
  normalizeCartItems,
  recommendCoffeeBundle,
  validateCheckoutForm,
} from './storeLogic';

test('PRODUCTS catalog defines the exact three requested pouch sizes with updated SDG prices', () => {
  assert.equal(PRODUCTS.length, 3);
  assert.deepEqual(
    PRODUCTS.map((p) => p.name),
    ['عبوة 200 جرام', 'عبوة 100 جرام', 'عبوة 50 جرام']
  );
  assert.deepEqual(
    PRODUCTS.map((p) => p.priceSdg),
    [24000, 12000, 6000]
  );
});

test('FLAVORS catalog includes all four requested flavors and applies symbolic spice surcharges', () => {
  assert.deepEqual(
    FLAVORS.map((f) => f.label),
    ['سادة (موية وبن)', 'زنجبيل (جبنة بي دوا)', 'هبهان', 'قرفة']
  );

  // Plain keeps base prices
  assert.equal(getProductUnitPrice('200g', 'plain'), 24000);
  assert.equal(getProductUnitPrice('100g', 'plain'), 12000);
  assert.equal(getProductUnitPrice('50g', 'plain'), 6000);

  // Spiced flavors add proportional symbolic surcharge (+2000 / +1000 / +500)
  assert.equal(getProductUnitPrice('200g', 'ginger'), 26000);
  assert.equal(getProductUnitPrice('100g', 'cardamom'), 13000);
  assert.equal(getProductUnitPrice('50g', 'cinnamon'), 6500);
});

test('DELIVERY_ZONES restricts delivery options to Khartoum, Bahri, Omdurman, and Northern State without preset fees', () => {
  assert.deepEqual(
    DELIVERY_ZONES.map((z) => z.name),
    ['الخرطوم', 'بحري', 'أم درمان', 'الولاية الشمالية']
  );
  assert.ok(DELIVERY_ZONES.every((z) => z.feeSdg === 0));
});

test('formatSdg formats integer Sudanese pound amounts cleanly', () => {
  assert.equal(formatSdg(24000), '24,000 ج.س');
  assert.equal(formatSdg(0), '0 ج.س');
});

test('addOrIncrementCartItem merges matching product + flavor + grind and separates distinct flavors or grinds', () => {
  const first = addOrIncrementCartItem([], '200g', 'ginger', 'jebena_fine');
  assert.equal(first.length, 1);
  assert.equal(first[0].quantity, 1);

  const second = addOrIncrementCartItem(first, '200g', 'ginger', 'jebena_fine');
  assert.equal(second.length, 1);
  assert.equal(second[0].quantity, 2);

  const third = addOrIncrementCartItem(second, '200g', 'plain', 'jebena_fine');
  assert.equal(third.length, 2);

  const fourth = addOrIncrementCartItem(third, '200g', 'plain', 'whole_bean');
  assert.equal(fourth.length, 3);
});

test('normalizeCartItems safely defaults legacy stored cart items without flavor to plain', () => {
  const migrated = normalizeCartItems([{ productId: '100g', quantity: 2, grind: 'jebena_fine' }]);
  assert.equal(migrated[0].flavor, 'plain');
  assert.equal(migrated[0].quantity, 2);
});

test('calculateOrderTotals computes subtotal with spiced flavor prices and deferred delivery fee', () => {
  const items = [
    { productId: '200g' as const, flavor: 'ginger' as const, quantity: 2, grind: 'jebena_fine' as const },
    { productId: '50g' as const, flavor: 'plain' as const, quantity: 1, grind: 'whole_bean' as const },
  ];

  const khartoumDelivery = calculateOrderTotals(items, 'delivery', 'khartoum');
  assert.equal(khartoumDelivery.itemsCount, 3);
  assert.equal(khartoumDelivery.subtotalSdg, 58000); // 2 * 26000 + 6000
  assert.equal(khartoumDelivery.deliveryFeeSdg, 0);
  assert.equal(khartoumDelivery.grandTotalSdg, 58000);

  const directPickup = calculateOrderTotals(items, 'pickup', 'khartoum');
  assert.equal(directPickup.deliveryFeeSdg, 0);
  assert.equal(directPickup.grandTotalSdg, 58000);
});

test('validateCheckoutForm enforces required customer, phone, and delivery address fields', () => {
  const emptyErrors = validateCheckoutForm(INITIAL_CHECKOUT_FORM, []);
  assert.ok(emptyErrors.items);
  assert.ok(emptyErrors.customerName);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.address);

  const pickupErrors = validateCheckoutForm(
    {
      ...INITIAL_CHECKOUT_FORM,
      customerName: 'أحمد محمد',
      phone: '0128095895',
      fulfillment: 'pickup',
      address: '',
    },
    [{ productId: '100g', flavor: 'cardamom', quantity: 1, grind: 'jebena_fine' }]
  );
  assert.deepEqual(pickupErrors, {});
});

test('buildDetailedWhatsAppOrderUrl encodes full itemized invoice, flavor label, and deferred delivery label', () => {
  const items = [
    { productId: '200g' as const, flavor: 'ginger' as const, quantity: 2, grind: 'jebena_fine' as const },
  ];
  const totals = calculateOrderTotals(items, 'delivery', 'northern_state');
  const url = buildDetailedWhatsAppOrderUrl({
    orderCode: 'NR-2026-1042',
    createdAtIso: '2026-11-14T10:00:00.000Z',
    items,
    totals,
    customer: {
      customerName: 'سارة عثمان',
      phone: '0912345678',
      fulfillment: 'delivery',
      zoneId: 'northern_state',
      address: 'دنقلا — الحي الشرقي',
      paymentMethod: 'bankak',
      bankakRef: 'BK-99812',
      notes: 'التوصيل مساءً',
    },
  });

  assert.ok(url.startsWith(`https://wa.me/${WHATSAPP_NUMBER}?text=`));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.match(decoded, /NR-2026-1042/);
  assert.match(decoded, /زنجبيل \(جبنة بي دوا\)/);
  assert.match(decoded, /52,000 ج\.س/);
  assert.match(decoded, /الولاية الشمالية/);
  assert.ok(decoded.includes(DELIVERY_FEE_DEFERRED_LABEL));
  assert.match(decoded, /بنكك/);
  assert.match(decoded, /BK-99812/);
});

test('buildWhatsAppOrderUrl still encodes single-product links and base link', () => {
  const url = buildWhatsAppOrderUrl('عبوة 200 جرام');
  assert.ok(url.startsWith(`https://wa.me/${WHATSAPP_NUMBER}?text=`));
  assert.equal(buildWhatsAppOrderUrl(), `https://wa.me/${WHATSAPP_NUMBER}`);
});

test('clamp01 and computeScrollChoreography behave deterministically', () => {
  assert.equal(clamp01(-0.4), 0);
  assert.equal(clamp01(2.2), 1);
  assert.equal(clamp01(Number.NaN), 0);

  const atTop = computeScrollChoreography(0, 0, 900, 1800, false);
  assert.equal(atTop.pouchScale, 0.98);
  const atStory = computeScrollChoreography(900, 0, 900, 1800, false);
  assert.equal(atStory.pouchOpacity, 0);
  assert.equal(atStory.beanSpread, 2.35);
});

test('recommendCoffeeBundle maps occasion, brew method, and taste to exact product, flavor, grind, and price', () => {
  const dailyGinger = recommendCoffeeBundle({
    occasion: 'daily_wansa',
    brew: 'jebena_traditional',
    taste: 'warm_ginger',
  });
  assert.equal(dailyGinger.productId, '200g');
  assert.equal(dailyGinger.flavor, 'ginger');
  assert.equal(dailyGinger.grind, 'jebena_fine');
  assert.equal(dailyGinger.unitPriceSdg, 26000);

  const workPlainFilter = recommendCoffeeBundle({
    occasion: 'work_focus',
    brew: 'filter_press',
    taste: 'pure_classic',
  });
  assert.equal(workPlainFilter.productId, '100g');
  assert.equal(workPlainFilter.flavor, 'plain');
  assert.equal(workPlainFilter.grind, 'medium_drip');
  assert.equal(workPlainFilter.unitPriceSdg, 12000);

  const tastingCardamomWhole = recommendCoffeeBundle({
    occasion: 'hospitality_tasting',
    brew: 'whole_beans_home',
    taste: 'aromatic_cardamom',
  });
  assert.equal(tastingCardamomWhole.productId, '50g');
  assert.equal(tastingCardamomWhole.flavor, 'cardamom');
  assert.equal(tastingCardamomWhole.grind, 'whole_bean');
  assert.equal(tastingCardamomWhole.unitPriceSdg, 6500);
});

test('calculateJebenaRecipe clamps cups between 2 and 6 and computes exact grams and water ml', () => {
  const twoCups = calculateJebenaRecipe(1);
  assert.equal(twoCups.cups, 2);
  assert.equal(twoCups.coffeeGrams, 18);
  assert.equal(twoCups.waterMl, 130);

  const fourCups = calculateJebenaRecipe(4);
  assert.equal(fourCups.cups, 4);
  assert.equal(fourCups.coffeeGrams, 36);
  assert.equal(fourCups.waterMl, 260);

  const sixCups = calculateJebenaRecipe(10);
  assert.equal(sixCups.cups, 6);
  assert.equal(sixCups.coffeeGrams, 54);
  assert.equal(sixCups.waterMl, 390);
});

test('JEBENA_BREW_STAGES and FAQ_ITEMS are populated with valid Sudanese ritual and storefront data', () => {
  assert.equal(JEBENA_BREW_STAGES.length, 3);
  assert.ok(JEBENA_BREW_STAGES.every((s) => s.durationSec > 0 && s.title.length > 0));
  assert.equal(FAQ_ITEMS.length, 5);
  assert.ok(FAQ_ITEMS.some((f) => f.question.includes('بنكك')));
  assert.ok(FAQ_ITEMS.some((f) => f.question.includes('الولاية الشمالية')));
});

test('buildWhatsAppInquiryUrl encodes custom inquiry or default message cleanly', () => {
  const custom = buildWhatsAppInquiryUrl('مرحباً، أود الاستفسار عن طلبات الجملة');
  assert.ok(custom.startsWith(`https://wa.me/${WHATSAPP_NUMBER}?text=`));
  assert.match(decodeURIComponent(custom), /طلبات الجملة/);
});

