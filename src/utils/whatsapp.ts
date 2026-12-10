export const WHATSAPP_PHONE = '77026234498';
export const WHATSAPP_BASE_URL = `https://wa.me/${WHATSAPP_PHONE}?utm_source=chatgpt.com`;

/** Builds a WhatsApp / WhatsApp Web chat URL with optional prefilled message. */
export function buildWhatsAppUrl(message?: string): string {
  if (!message || !message.trim()) {
    return WHATSAPP_BASE_URL;
  }
  return `${WHATSAPP_BASE_URL}&text=${encodeURIComponent(message.trim())}`;
}
