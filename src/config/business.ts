export interface BusinessConfig {
  shopName: string;
  tagline: string;
  heroHeadline: string;
  heroSubtext: string;
  whatsappDisplay: string;
  whatsappInternational: string;
  address: string;
  mapsAddress: string;
  email: string;
  hours: string;
  announcement: string;
  freeDeliveryThreshold: number;
  standardDeliveryCharge: number;
}

export const DEFAULT_BUSINESS_CONFIG: BusinessConfig = {
  shopName: 'KGN GARMENTS',
  tagline: 'Premium Denim & Contemporary Jeans',
  heroHeadline: 'Find Your Perfect Fit.',
  heroSubtext:
    'Discover premium denim styles designed for everyday comfort and effortless fashion.',
  whatsappDisplay: '+91 7838359013',
  whatsappInternational: '9197838359013',
  address: 'Muradi Road, Batla House, Okhla, New Delhi, Delhi 110025, India.',
  mapsAddress: 'Muradi Road, Batla House Chowk, Okhla, New Delhi, Delhi 110025, India.',
  email: 'care@kgngarments.in',
  hours: 'Mon – Sun, 10:30 AM – 9:30 PM IST',
  announcement: 'Batla House, Okhla, New Delhi • Free Delivery on orders ₹1,499+ • WhatsApp Orders Open',
  freeDeliveryThreshold: 1499,
  standardDeliveryCharge: 79,
};

export function normalizeWhatsAppNumber(raw: string): string {
  return raw.replace(/[^\d]/g, '') || DEFAULT_BUSINESS_CONFIG.whatsappInternational;
}

export function buildWhatsAppUrl(message: string, phone = DEFAULT_BUSINESS_CONFIG.whatsappInternational): string {
  const cleanPhone = normalizeWhatsAppNumber(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppMessage(params: {
  productName: string;
  categoryLabel?: string;
  color?: string;
  size?: string;
  price?: number;
}): string {
  const details: string[] = [];
  if (params.categoryLabel) details.push(`Category: ${params.categoryLabel}`);
  if (params.color) details.push(`Colour: ${params.color}`);
  if (params.size) details.push(`Size: ${params.size}`);
  if (params.price !== undefined) details.push(`Sample Listed Price: ₹${params.price.toLocaleString('en-IN')}`);

  const detailText = details.length > 0 ? `\n\nSelected Preferences:\n- ${details.join('\n- ')}` : '';
  return `Hello KGN GARMENTS, I am interested in ${params.productName}. Please share its price, available sizes and colours.${detailText}`;
}

export function getGoogleMapsEmbedUrl(address = DEFAULT_BUSINESS_CONFIG.mapsAddress): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
}

export function getGoogleMapsDirectionsUrl(address = DEFAULT_BUSINESS_CONFIG.mapsAddress): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}
