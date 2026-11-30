// WhatsApp number: digits only, country code first.
export const WHATSAPP_NUMBER = "919891227010";
export const WHATSAPP_MESSAGE = "Hello Maayon, I'd like to know more about your projects.";
export const whatsappLink = () =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
