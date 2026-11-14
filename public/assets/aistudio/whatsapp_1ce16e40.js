// Noura Coffee's WhatsApp ordering number, international format, no leading +/00.
// To change the number later, edit only this constant.
export const WHATSAPP_NUMBER = '249128095895'

/**
 * Opens WhatsApp (app on mobile, web.whatsapp.com on desktop) with a
 * pre-filled Arabic order message for the given product.
 * @param {string} productName - e.g. "عبوة 200 جرام"
 */
export function handleOrder(productName) {
  const message = `مرحباً نورة كوفي، أود طلب ${productName}. يرجى تزويدي بتفاصيل الدفع والتوصيل. 🙏`
  const encoded = encodeURIComponent(message)
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`
  window.open(url, '_blank', 'noopener,noreferrer')
}
