export type FlavorId = 'plain' | 'ginger' | 'cardamom' | 'cinnamon';
export type GrindOptionId = 'jebena_fine' | 'medium_drip' | 'whole_bean';
export type FulfillmentMethod = 'delivery' | 'pickup';
export type PaymentMethod = 'cod' | 'bankak';
export type AppView = 'storefront' | 'checkout' | 'receipt';

export interface FlavorOption {
  id: FlavorId;
  name: string;
  subtitle: string;
  label: string;
  isSpiced: boolean;
  tastingNote: string;
}

export interface ProductItem {
  id: '200g' | '100g' | '50g';
  weight: string;
  name: string;
  description: string;
  usageTag: string;
  roastProfile: string;
  priceSdg: number;
}

export interface DeliveryZone {
  id: string;
  name: string;
  feeSdg: number;
  etaLabel: string;
}

export interface OrderCartItem {
  productId: ProductItem['id'];
  flavor: FlavorId;
  quantity: number;
  grind: GrindOptionId;
}

export interface CheckoutFormState {
  customerName: string;
  phone: string;
  fulfillment: FulfillmentMethod;
  zoneId: string;
  address: string;
  paymentMethod: PaymentMethod;
  bankakRef: string;
  notes: string;
}

export interface OrderTotals {
  itemsCount: number;
  subtotalSdg: number;
  deliveryFeeSdg: number;
  grandTotalSdg: number;
}

export interface ConfirmedOrder {
  orderCode: string;
  createdAtIso: string;
  items: OrderCartItem[];
  totals: OrderTotals;
  customer: CheckoutFormState;
}

export interface ValidationErrors {
  customerName?: string;
  phone?: string;
  zoneId?: string;
  address?: string;
  items?: string;
}

export interface ScrollChoreography {
  heroToExperience: number;
  experienceToStore: number;
  pouchScale: number;
  pouchOffsetX: number;
  pouchOffsetY: number;
  pouchOpacity: number;
  beanSpread: number;
}

export const WHATSAPP_NUMBER = '249118222378';
export const DISPLAY_PHONE = '0118222378';

export const PICKUP_LOCATION_TEXT = 'نقطة استلام نورة كوفي — الخرطوم · يتم تنسيق موعد الاستلام المباشر معك عبر واتساب';
export const BANKAK_ACCOUNT_INFO = 'تحويل عبر تطبيق بنك الخرطوم (بنكك): أرفق رقم الإشعار المرجعي أدناه أو أرسل صورة الإشعار عبر واتساب لتأكيد التجهيز فوراً.';
export const DELIVERY_FEE_DEFERRED_LABEL = 'يُحدد لاحقاً';

export const FIELD_LIMITS = {
  customerName: 80,
  phone: 20,
  address: 200,
  bankakRef: 48,
  notes: 240,
} as const;

export const ASSETS = {
  logo: '/assets/aistudio/logo_f2e1e743.png',
  wordmark: '/assets/aistudio/wordmark_23541ee1.png',
  sticker: '/assets/aistudio/sticker_e0af858a.png',
  bagPhoto: '/assets/aistudio/bag-photo_7824a1bb.jpg',
} as const;

export const DEFAULT_FLAVOR: FlavorId = 'plain';

export const FLAVORS: readonly FlavorOption[] = [
  {
    id: 'plain',
    name: 'سادة',
    subtitle: 'موية وبن',
    label: 'سادة (موية وبن)',
    isSpiced: false,
    tastingNote: 'بن نورة المحمص النقي دون أي إضافات، يبرز حلاوة التحميص المتوازن وقوام الجبنة الأصيل.',
  },
  {
    id: 'ginger',
    name: 'زنجبيل',
    subtitle: 'جبنة بي دوا',
    label: 'زنجبيل (جبنة بي دوا)',
    isSpiced: true,
    tastingNote: 'مزيج سوداني دافئ يجمع فخامة البن مع الزنجبيل الطبيعي لنكهة جبنة بي دوا غنية ومتجددة.',
  },
  {
    id: 'cardamom',
    name: 'هبهان',
    subtitle: 'نفحة عطرية',
    label: 'هبهان',
    isSpiced: true,
    tastingNote: 'توليفة فاخرة ممزوجة بالهبهان الفواح تملأ المكان عبقاً وتمنح الفنجان نعومة مخملية.',
  },
  {
    id: 'cinnamon',
    name: 'قرفة',
    subtitle: 'دفءٌ متوازن',
    label: 'قرفة',
    isSpiced: true,
    tastingNote: 'نفحات القرفة الدافئة تمتزج بانسيابية مع عمق البن المحمص لتجربة هادئة وآسرة.',
  },
];

export const SPICE_SURCHARGE_BY_PRODUCT: Record<ProductItem['id'], number> = {
  '200g': 1000,
  '100g': 1000,
  '50g': 1000,
};

export const PRODUCTS: readonly ProductItem[] = [
  {
    id: '200g',
    weight: '200 جرام',
    name: 'عبوة 200 جرام',
    description: 'العبوة الفاخرة لطقوس القهوة اليومية والونسة الأصيلة',
    usageTag: 'الأكثر طلباً · تحميص طازج',
    roastProfile: 'تحميص متوسط متقن يبرز إيحاءات الكراميل الدافئ والشوكولاتة الداكنة',
    priceSdg: 25000,
  },
  {
    id: '100g',
    weight: '100 جرام',
    name: 'عبوة 100 جرام',
    description: 'الحجم العملي المثالي لأوقات العمل والتركيز',
    usageTag: 'عملية · محكمة الإغلاق',
    roastProfile: 'نكهة سودانية أصيلة وقوام مخملي متوازن يرافق تفاصيل يومك',
    priceSdg: 15000,
  },
  {
    id: '50g',
    weight: '50 جرام',
    name: 'عبوة 50 جرام',
    description: 'للتذوق الأول ولحظات الضيافة السودانية الراقية',
    usageTag: 'حجم التذوق · ضيافة أنيقة',
    roastProfile: 'عبوة مخصصة لتجربة نكهة نورة الفريدة أو تقديمها كإهداء أنيق',
    priceSdg: 7000,
  },
];

export const GRIND_OPTIONS: readonly { id: GrindOptionId; label: string }[] = [
  { id: 'jebena_fine', label: 'مطحونة للجبنة السودانية (ناعم)' },
  { id: 'medium_drip', label: 'مطحونة متوسط (فلتر / فرينش برس)' },
  { id: 'whole_bean', label: 'حبوب كاملة محمصة' },
];

export const DELIVERY_ZONES: readonly DeliveryZone[] = [
  { id: 'khartoum', name: 'الخرطوم', feeSdg: 0, etaLabel: 'توصيل منزلي' },
  { id: 'bahri', name: 'بحري', feeSdg: 0, etaLabel: 'توصيل منزلي' },
  { id: 'omdurman', name: 'أم درمان', feeSdg: 0, etaLabel: 'توصيل منزلي' },
  { id: 'northern_state', name: 'الولاية الشمالية', feeSdg: 0, etaLabel: 'شحن وتوصيل' },
];

export const INITIAL_CHECKOUT_FORM: CheckoutFormState = {
  customerName: '',
  phone: '',
  fulfillment: 'delivery',
  zoneId: 'khartoum',
  address: '',
  paymentMethod: 'cod',
  bankakRef: '',
  notes: '',
};

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * clamp01(t);
}

export function formatSdg(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${safe.toLocaleString('en-US')} ج.س`;
}

export function getProductById(productId: ProductItem['id']): ProductItem {
  return PRODUCTS.find((p) => p.id === productId) ?? PRODUCTS[0];
}

export function getFlavorById(flavorId?: string): FlavorOption {
  return FLAVORS.find((f) => f.id === flavorId) ?? FLAVORS[0];
}

export function getFlavorLabel(flavorId?: string): string {
  return getFlavorById(flavorId).label;
}

export function getFlavorSurcharge(productId: ProductItem['id'], flavorId: FlavorId = DEFAULT_FLAVOR): number {
  const flavor = getFlavorById(flavorId);
  return flavor.isSpiced ? SPICE_SURCHARGE_BY_PRODUCT[productId] : 0;
}

export function getProductUnitPrice(productId: ProductItem['id'], flavorId: FlavorId = DEFAULT_FLAVOR): number {
  const product = getProductById(productId);
  return product.priceSdg + getFlavorSurcharge(product.id, flavorId);
}

export function getGrindLabel(grindId: GrindOptionId): string {
  return GRIND_OPTIONS.find((g) => g.id === grindId)?.label ?? GRIND_OPTIONS[0].label;
}

export function getZoneById(zoneId: string): DeliveryZone | undefined {
  return DELIVERY_ZONES.find((z) => z.id === zoneId);
}

export function normalizeDigits(value: string): string {
  return value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function sanitizeTextField(value: string, maxLen: number): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function normalizeCartItems(rawItems: readonly Partial<OrderCartItem>[]): OrderCartItem[] {
  return rawItems
    .filter((item): item is Partial<OrderCartItem> & { productId: ProductItem['id'] } => Boolean(item?.productId))
    .map((item) => {
      const safeQty = Number.isFinite(item.quantity) ? Math.floor(item.quantity as number) : 1;
      return {
        productId: getProductById(item.productId).id,
        flavor: getFlavorById(item.flavor).id,
        quantity: Math.max(1, Math.min(99, safeQty)),
        grind: GRIND_OPTIONS.some((g) => g.id === item.grind)
          ? (item.grind as GrindOptionId)
          : 'jebena_fine',
      };
    });
}

export function addOrIncrementCartItem(
  items: OrderCartItem[],
  productId: ProductItem['id'],
  flavor: FlavorId = DEFAULT_FLAVOR,
  grind: GrindOptionId = 'jebena_fine'
): OrderCartItem[] {
  const safeFlavor = getFlavorById(flavor).id;
  const existingIndex = items.findIndex(
    (item) =>
      item.productId === productId &&
      (item.flavor ?? DEFAULT_FLAVOR) === safeFlavor &&
      item.grind === grind
  );
  if (existingIndex >= 0) {
    return items.map((item, idx) =>
      idx === existingIndex ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item
    );
  }
  return [...items, { productId, flavor: safeFlavor, quantity: 1, grind }];
}

export function calculateOrderTotals(
  items: readonly OrderCartItem[],
  _fulfillment: FulfillmentMethod,
  _zoneId: string
): OrderTotals {
  let itemsCount = 0;
  let subtotalSdg = 0;

  for (const item of items) {
    if (!Number.isFinite(item.quantity)) continue;
    const qty = Math.max(0, Math.min(99, Math.floor(item.quantity)));
    if (qty <= 0) continue;
    const unitPrice = getProductUnitPrice(item.productId, item.flavor ?? DEFAULT_FLAVOR);
    itemsCount += qty;
    subtotalSdg += unitPrice * qty;
  }

  const deliveryFeeSdg = 0;

  return {
    itemsCount,
    subtotalSdg,
    deliveryFeeSdg,
    grandTotalSdg: subtotalSdg,
  };
}

export function validateCheckoutForm(
  form: CheckoutFormState,
  items: readonly OrderCartItem[]
): ValidationErrors {
  const errors: ValidationErrors = {};

  const activeItems = items.filter((item) => Number.isFinite(item.quantity) && item.quantity > 0);
  if (activeItems.length === 0) {
    errors.items = 'يرجى اختيار عبوة واحدة على الأقل لإتمام الطلب.';
  }

  const cleanName = sanitizeTextField(form.customerName, FIELD_LIMITS.customerName);
  if (cleanName.length < 2) {
    errors.customerName = 'يرجى إدخال الاسم الكامل.';
  }

  const digits = normalizeDigits(form.phone).replace(/[^\d]/g, '');
  if (digits.length < 9 || digits.length > 15) {
    errors.phone = 'يرجى إدخال رقم هاتف / واتساب صحيح (9 أرقام على الأقل).';
  }

  if (form.fulfillment === 'delivery') {
    if (!getZoneById(form.zoneId)) {
      errors.zoneId = 'يرجى اختيار منطقة التوصيل.';
    }
    const cleanAddress = sanitizeTextField(form.address, FIELD_LIMITS.address);
    if (cleanAddress.length < 5) {
      errors.address = 'يرجى كتابة العنوان التفصيلي أو أقرب معلم بارز للتوصيل.';
    }
  }

  return errors;
}

export function generateOrderCode(timestampMs: number = Date.now()): string {
  const timeSuffix = String(Math.abs(Math.floor(timestampMs)) % 10000).padStart(4, '0');
  let randomChars = '';
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(2);
    globalThis.crypto.getRandomValues(bytes);
    randomChars = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  } else {
    randomChars = String(Math.floor(Math.random() * 100)).padStart(2, '0');
  }
  return `NR-2026-${timeSuffix}${randomChars.slice(0, 2)}`;
}

export function buildWhatsAppOrderUrl(productName?: string): string {
  const safeName = productName ? sanitizeTextField(productName, 120) : '';
  if (!safeName) {
    return `https://wa.me/${WHATSAPP_NUMBER}`;
  }
  const message = `مرحباً نورة كوفي، أود طلب ${safeName}...`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function formatConfirmedOrderMessage(order: ConfirmedOrder): string {
  const lines: string[] = [
    `مرحباً نورة كوفي، أود تأكيد الطلب التالي:`,
    `رقم الطلب: ${order.orderCode}`,
    ``,
    `المنتجات:`,
  ];

  order.items.forEach((item, index) => {
    const product = getProductById(item.productId);
    const flavorLabel = getFlavorLabel(item.flavor);
    const unitPrice = getProductUnitPrice(item.productId, item.flavor ?? DEFAULT_FLAVOR);
    const lineTotal = unitPrice * item.quantity;
    lines.push(
      `${index + 1}. ${product.name} — ${flavorLabel} (${getGrindLabel(item.grind)}) × ${item.quantity} = ${formatSdg(lineTotal)}`
    );
  });

  lines.push('');
  lines.push(`إجمالي العبوات: ${formatSdg(order.totals.subtotalSdg)}`);

  if (order.customer.fulfillment === 'delivery') {
    const zone = getZoneById(order.customer.zoneId);
    lines.push(`طريقة الاستلام: توصيل للمنزل (${zone?.name ?? ''})`);
    lines.push(`رسوم التوصيل: ${DELIVERY_FEE_DEFERRED_LABEL}`);
    lines.push(`العنوان: ${sanitizeTextField(order.customer.address, FIELD_LIMITS.address)}`);
  } else {
    lines.push(`طريقة الاستلام: استلام مباشر (مجاني)`);
  }

  lines.push(
    order.customer.fulfillment === 'delivery'
      ? `الإجمالي الحالي: ${formatSdg(order.totals.grandTotalSdg)} (غير شامل رسوم التوصيل)`
      : `الإجمالي النهائي: ${formatSdg(order.totals.grandTotalSdg)}`
  );
  lines.push('');
  lines.push(`الاسم: ${sanitizeTextField(order.customer.customerName, FIELD_LIMITS.customerName)}`);
  lines.push(`الهاتف: ${sanitizeTextField(normalizeDigits(order.customer.phone), FIELD_LIMITS.phone)}`);
  const cleanRef = sanitizeTextField(order.customer.bankakRef, FIELD_LIMITS.bankakRef);
  lines.push(
    `وسيلة الدفع: ${
      order.customer.paymentMethod === 'bankak'
        ? `تحويل بنكي عبر بنكك${cleanRef ? ` (رقم المرجع: ${cleanRef})` : ''}`
        : 'الدفع عند الاستلام'
    }`
  );

  const cleanNotes = sanitizeTextField(order.customer.notes, FIELD_LIMITS.notes);
  if (cleanNotes) {
    lines.push(`ملاحظات: ${cleanNotes}`);
  }

  return lines.join('\n').slice(0, 1800);
}

export function buildDetailedWhatsAppOrderUrl(order: ConfirmedOrder): string {
  const message = formatConfirmedOrderMessage(order);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppInquiryUrl(customPrompt?: string): string {
  const safePrompt = customPrompt ? sanitizeTextField(customPrompt, 240) : '';
  const text =
    safePrompt.length > 0
      ? safePrompt
      : 'مرحباً نورة كوفي، لدي استفسار حول العبوات والطلب...';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export type RecommenderOccasionId = 'daily_wansa' | 'work_focus' | 'hospitality_tasting';
export type RecommenderBrewId = 'jebena_traditional' | 'filter_press' | 'whole_beans_home';
export type RecommenderTasteId = 'pure_classic' | 'warm_ginger' | 'aromatic_cardamom' | 'smooth_cinnamon';

export interface RecommenderInput {
  occasion: RecommenderOccasionId;
  brew: RecommenderBrewId;
  taste: RecommenderTasteId;
}

export interface CoffeeRecommendation {
  productId: ProductItem['id'];
  flavor: FlavorId;
  grind: GrindOptionId;
  unitPriceSdg: number;
  headline: string;
  reason: string;
}

export function recommendCoffeeBundle(input: RecommenderInput): CoffeeRecommendation {
  const productId: ProductItem['id'] =
    input.occasion === 'daily_wansa'
      ? '200g'
      : input.occasion === 'work_focus'
        ? '100g'
        : '50g';

  const flavor: FlavorId =
    input.taste === 'warm_ginger'
      ? 'ginger'
      : input.taste === 'aromatic_cardamom'
        ? 'cardamom'
        : input.taste === 'smooth_cinnamon'
          ? 'cinnamon'
          : 'plain';

  const grind: GrindOptionId =
    input.brew === 'filter_press'
      ? 'medium_drip'
      : input.brew === 'whole_beans_home'
        ? 'whole_bean'
        : 'jebena_fine';

  const product = getProductById(productId);
  const flavorObj = getFlavorById(flavor);
  const unitPriceSdg = getProductUnitPrice(productId, flavor);

  const occasionReason =
    productId === '200g'
      ? 'حجم الـ 200 جرام هو الخيار الأوفر للجلسات اليومية ولمّة الأهل والونسة.'
      : productId === '100g'
        ? 'حجم الـ 100 جرام عملي ومحكم الإغلاق ليرافقك في أوقات العمل والتركيز.'
        : 'حجم الـ 50 جرام مثالي للتجربة الأولى أو لتقديم ضيافة سودانية أنيقة.';

  return {
    productId,
    flavor,
    grind,
    unitPriceSdg,
    headline: `${product.name} · ${flavorObj.label}`,
    reason: `${occasionReason} ${flavorObj.tastingNote}`,
  };
}

export interface JebenaRecipe {
  cups: number;
  coffeeGrams: number;
  waterMl: number;
  spiceAmountHint: string;
  heatTip: string;
}

export interface JebenaBrewStage {
  id: string;
  stepNumber: string;
  title: string;
  durationSec: number;
  instruction: string;
}

export const JEBENA_BREW_STAGES: readonly JebenaBrewStage[] = [
  {
    id: 'stage_water_heat',
    stepNumber: '01',
    title: 'تحمية الماء واستخلاص العبق',
    durationSec: 45,
    instruction: 'ضع الماء في الجبنة أو الكنكة على نار هادئة حتى تبدأ فقاعات التسخين الأولى بالظهور دون غليان عنيف.',
  },
  {
    id: 'stage_bloom_simmer',
    stepNumber: '02',
    title: 'إضافة البن والفوران الهادئ',
    durationSec: 60,
    instruction: 'أضف بن نورة كوفي المطحون وحرّك بهدوء حتى تتكون طبقة الوش الكثيفة وترتفع القهوة ببطء.',
  },
  {
    id: 'stage_settle_pour',
    stepNumber: '03',
    title: 'التهدئة والركود قبل الصب',
    durationSec: 30,
    instruction: 'ارفع الجبنة عن النار واترك البن يركد في القاع تماماً، ثم صبّ في الفناجين واستمتع بصفاء النكهة.',
  },
];

export function calculateJebenaRecipe(rawCups: number): JebenaRecipe {
  const cups = Number.isFinite(rawCups) ? Math.max(2, Math.min(6, Math.round(rawCups))) : 3;
  const coffeeGrams = cups * 9;
  const waterMl = cups * 65;

  const spiceAmountHint =
    cups <= 3
      ? 'البهارات موزونة مسبقاً في توليفة نورة؛ وإن اخترت السادة يمكنك إضافة نصف ملعقة صغيرة زنجبيل أو 3 حبات هبهان.'
      : 'البهارات موزونة مسبقاً في توليفة نورة؛ وإن اخترت السادة يمكنك إضافة ملعقة صغيرة زنجبيل أو 5 حبات هبهان.';

  return {
    cups,
    coffeeGrams,
    waterMl,
    spiceAmountHint,
    heatTip: 'نار هادئة متدرجة تمنحك قواماً غنياً وتحفظ الزيوت العطرية دون مرارة.',
  };
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq_roast_freshness',
    category: 'التحميص والجودة',
    question: 'متى يتم تحميص وطحن القهوة قبل إرسال الطلب؟',
    answer:
      'نحمص بن نورة كوفي على دفعات صغيرة ومدروسة، ويتم الطحن والتعبئة في أكياس محكمة الإغلاق فور تجهيز الطلب لضمان وصول العبق الكامل والزيوت العطرية طازجة إلى منزلك.',
  },
  {
    id: 'faq_flavors_difference',
    category: 'النكهات والبهارات',
    question: 'ما الفرق بين القهوة السادة (موية وبن) ونكهات البهارات السودانية؟',
    answer:
      'القهوة السادة (موية وبن) تقدم لك طعم البن المحمص الصافي بالسعر الأساسي، بينما تضم نكهات الزنجبيل (جبنة بي دوا)، الهبهان، والقرفة بهارات طبيعية منتقاة ومطحونة بنسب موزونة بزيادة سعرية رمزية لكل عبوة.',
  },
  {
    id: 'faq_delivery_zones',
    category: 'التوصيل والاستلام',
    question: 'كيف يتم حساب رسوم التوصيل للخرطوم وبحري وأم درمان والولاية الشمالية؟',
    answer:
      'نوفر التوصيل المنزلي إلى الخرطوم، بحري، أم درمان، والولاية الشمالية، وتُحدد تكلفة التوصيل لاحقاً عبر واتساب بحسب موقعك الدقيق، كما يمكنك اختيار الاستلام المباشر مجاناً.',
  },
  {
    id: 'faq_bankak_payment',
    category: 'الدفع عبر بنكك',
    question: 'كيف أؤكد طلبي عند اختيار التحويل البنكي عبر تطبيق بنكك؟',
    answer:
      'بعد اختيار «تحويل عبر بنكك» في صفحة الطلب، يمكنك كتابة رقم الإشعار المرجعي اختيارياً أو إرسال صورة إشعار التحويل مباشرة في محادثة واتساب مع رسالة الطلب الجاهزة ليتم اعتماد طلبك فوراً.',
  },
  {
    id: 'faq_grind_options',
    category: 'درجات الطحن',
    question: 'هل تتوفر القهوة مطحونة للجبنة أم حبوب كاملة؟',
    answer:
      'نوفر ثلاث درجات حسب رغبتك: طحنة ناعمة مخصصة للجبنة السودانية الأصيلة، طحنة متوسطة للفلتر والفرينش برس، أو حبوب كاملة محمصة لمن يفضل الطحن في المنزل.',
  },
];

export function computeScrollChoreography(
  scrollY: number,
  heroTop: number,
  experienceTop: number,
  storeTop: number,
  isMobileViewport: boolean
): ScrollChoreography {
  const heroSpan = Math.max(1, experienceTop - heroTop);
  const expSpan = Math.max(1, storeTop - experienceTop);

  const heroToExperience = clamp01((scrollY - heroTop) / heroSpan);
  const experienceToStore = clamp01((scrollY - experienceTop) / expSpan);

  const baseRestX = isMobileViewport ? 0 : -1.55;
  const exitTargetX = isMobileViewport ? 0 : -2.25;

  const pouchScale = lerp(
    isMobileViewport ? 0.54 : 0.98,
    isMobileViewport ? 0.24 : 0.36,
    heroToExperience
  );
  const pouchOffsetX = lerp(baseRestX, exitTargetX, heroToExperience);
  const pouchOffsetY = lerp(
    isMobileViewport ? 1.02 : 0.05,
    isMobileViewport ? 2.85 : 2.35,
    heroToExperience
  );
  const pouchOpacity = lerp(1, 0, clamp01(heroToExperience * 1.25));
  const beanSpread = lerp(1, 2.35, heroToExperience);

  return {
    heroToExperience,
    experienceToStore,
    pouchScale,
    pouchOffsetX,
    pouchOffsetY,
    pouchOpacity,
    beanSpread,
  };
}

