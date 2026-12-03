import type { CartItem, StoreSettings } from '../types';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'KashurKart',
  whatsappPhone: '',
  whatsappEnabled: true,
  deliveryCharge: 149,
  freeDeliveryThreshold: 2500,
};

export function formatWhatsAppINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(amount)));
}

export interface PhoneValidationResult {
  ok: boolean;
  normalized: string;
  error?: string;
}

/**
 * Normalizes and validates a WhatsApp Business phone number into
 * international digits-only format (no '+', spaces, or leading zeros).
 * Defaults 10-digit local numbers to country code 91 (India).
 */
export function normalizeWhatsAppPhone(
  rawInput: string,
  defaultCountryCode = '91'
): PhoneValidationResult {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) {
    return {
      ok: false,
      normalized: '',
      error:
        'WhatsApp Business number is not configured yet. Please set it in Owner Admin -> WhatsApp Settings.',
    };
  }

  if (/[^0-9+\s().-]/.test(trimmed)) {
    return {
      ok: false,
      normalized: '',
      error:
        'Phone number must contain digits only in international format without + or spaces (e.g. 919876543210).',
    };
  }

  let digits = trimmed.replace(/\D/g, '').replace(/^0+/, '');

  if (digits.length === 10) {
    digits = `${defaultCountryCode}${digits}`;
  }

  if (digits.startsWith('91') && digits.length !== 12) {
    return {
      ok: false,
      normalized: '',
      error:
        'Indian WhatsApp numbers must be 12 digits including country code 91 (e.g. 919876543210).',
    };
  }

  if (!/^[1-9][0-9]{9,14}$/.test(digits)) {
    return {
      ok: false,
      normalized: '',
      error:
        'Enter a valid international WhatsApp number (10-15 digits without +, spaces, or leading zeros).',
    };
  }

  return {
    ok: true,
    normalized: digits,
  };
}

export interface CalculatedCartSummary {
  subtotal: number;
  discount: number;
  discountedSubtotal: number;
  shipping: number;
  total: number;
}

export function calculateCartSummary(
  items: CartItem[],
  settings: Pick<StoreSettings, 'deliveryCharge' | 'freeDeliveryThreshold'>,
  discount = 0
): CalculatedCartSummary {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.unitPrice) * Math.max(0, item.quantity),
    0
  );
  const cleanDiscount = Math.max(0, Math.min(subtotal, Math.round(discount)));
  const discountedSubtotal = Math.max(0, subtotal - cleanDiscount);

  let shipping = 0;
  if (discountedSubtotal > 0 && settings.deliveryCharge > 0) {
    if (
      settings.freeDeliveryThreshold > 0 &&
      discountedSubtotal >= settings.freeDeliveryThreshold
    ) {
      shipping = 0;
    } else {
      shipping = Math.round(settings.deliveryCharge);
    }
  }

  const total = discountedSubtotal + shipping;
  return {
    subtotal,
    discount: cleanDiscount,
    discountedSubtotal,
    shipping,
    total,
  };
}

export interface WhatsAppOrderMessageInput {
  storeName?: string;
  customerName?: string;
  items: CartItem[];
  subtotal: number;
  discount?: number;
  promoCode?: string | null;
  shipping: number;
  deliveryChargeConfigured?: number;
  freeDeliveryThreshold?: number;
  total: number;
}

export function buildWhatsAppOrderMessage(input: WhatsAppOrderMessageInput): string {
  const storeName = (input.storeName || 'KashurKart').trim() || 'KashurKart';
  const customerName = (input.customerName || '').trim();

  const lines: string[] = [`Hello ${storeName}!`, '', 'I want to place an order.'];

  if (customerName) {
    lines.push(`Customer Name: ${customerName}`);
  }

  lines.push('', 'Products:');

  input.items.forEach((item, index) => {
    const variantSuffix =
      item.variantLabel && item.variantLabel !== 'Standard'
        ? ` (${item.variantLabel})`
        : '';
    const lineTotal = item.unitPrice * item.quantity;
    lines.push(
      `${index + 1}. ${item.name}${variantSuffix} - Quantity: ${item.quantity} x ${formatWhatsAppINR(
        item.unitPrice
      )} = ${formatWhatsAppINR(lineTotal)}`
    );
  });

  lines.push('', `Order subtotal: ${formatWhatsAppINR(input.subtotal)}`);

  if (input.discount && input.discount > 0) {
    lines.push(
      `Discount${input.promoCode ? ` (${input.promoCode})` : ''}: -${formatWhatsAppINR(
        input.discount
      )}`
    );
  }

  if (input.shipping > 0) {
    lines.push(`Delivery charges: ${formatWhatsAppINR(input.shipping)}`);
  } else if (
    input.deliveryChargeConfigured !== undefined &&
    input.deliveryChargeConfigured > 0 &&
    input.freeDeliveryThreshold &&
    input.freeDeliveryThreshold > 0
  ) {
    lines.push(
      `Delivery charges: Complimentary (Free above ${formatWhatsAppINR(
        input.freeDeliveryThreshold
      )})`
    );
  } else if (input.deliveryChargeConfigured === 0) {
    lines.push('Delivery charges: Complimentary');
  }

  lines.push(`Estimated total: ${formatWhatsAppINR(input.total)}`);
  lines.push(
    '',
    'Please confirm product availability, delivery charges and final order details.',
    '',
    'Thank you!'
  );

  return lines.join('\n');
}

export interface WhatsAppProductInquiryInput {
  storeName?: string;
  customerName?: string;
  productName: string;
  variantLabel?: string;
  quantity: number;
  unitPrice: number;
}

export function buildWhatsAppProductInquiryMessage(
  input: WhatsAppProductInquiryInput
): string {
  const storeName = (input.storeName || 'KashurKart').trim() || 'KashurKart';
  const customerName = (input.customerName || '').trim();
  const variantSuffix = input.variantLabel ? ` (${input.variantLabel})` : '';
  const estimatedTotal = input.unitPrice * input.quantity;

  const lines: string[] = [
    `Hello ${storeName}!`,
    '',
    'I would like to inquire about / order this product:',
  ];

  if (customerName) {
    lines.push(`Customer Name: ${customerName}`);
  }

  lines.push(
    `Product: ${input.productName}${variantSuffix}`,
    `Quantity: ${input.quantity}`,
    `Price per unit: ${formatWhatsAppINR(input.unitPrice)}`,
    `Estimated item total: ${formatWhatsAppINR(estimatedTotal)}`,
    '',
    'Please confirm product availability, delivery charges and final order details.',
    '',
    'Thank you!'
  );

  return lines.join('\n');
}

export interface WhatsAppLinkResult {
  ok: boolean;
  url: string | null;
  error?: string;
}

export function buildWhatsAppLink(
  rawPhone: string,
  message: string,
  whatsappEnabled = true
): WhatsAppLinkResult {
  if (!whatsappEnabled) {
    return {
      ok: false,
      url: null,
      error: 'WhatsApp ordering is currently paused by the store owner. Please use Express Checkout.',
    };
  }

  const phoneCheck = normalizeWhatsAppPhone(rawPhone);
  if (!phoneCheck.ok) {
    return {
      ok: false,
      url: null,
      error: phoneCheck.error,
    };
  }

  return {
    ok: true,
    url: `https://wa.me/${phoneCheck.normalized}?text=${encodeURIComponent(message)}`,
  };
}
