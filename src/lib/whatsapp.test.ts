import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppLink,
  buildWhatsAppOrderMessage,
  buildWhatsAppProductInquiryMessage,
  calculateCartSummary,
  normalizeWhatsAppPhone,
} from './whatsapp.ts';
import type { CartItem, StoreSettings } from '../types.ts';

const TEST_SETTINGS: StoreSettings = {
  storeName: 'KashurKart',
  whatsappPhone: '919876543210',
  whatsappEnabled: true,
  deliveryCharge: 149,
  freeDeliveryThreshold: 2500,
};

const MULTI_ITEMS: CartItem[] = [
  {
    productId: 'kk-apples-ambri',
    variantId: '3kg',
    variantLabel: '3 kg Crate',
    name: 'Kashmiri Apples',
    category: 'Kashmiri Apples',
    image: '/img/apples.jpg',
    unitPrice: 450,
    quantity: 2,
  },
  {
    productId: 'kk-dryfruits-walnuts',
    variantId: '500g',
    variantLabel: '500g Pack',
    name: 'Kashmiri Walnuts',
    category: 'Dry Fruits',
    image: '/img/walnuts.jpg',
    unitPrice: 890,
    quantity: 1,
  },
];

describe('WhatsApp Business Phone Normalization & Validation', () => {
  it('defaults 10-digit Indian numbers to country code 91', () => {
    const res = normalizeWhatsAppPhone('9876543210');
    assert.equal(res.ok, true);
    assert.equal(res.normalized, '919876543210');
  });

  it('strips +, spaces, dashes, and leading zeros', () => {
    const res = normalizeWhatsAppPhone('+91 98765-43210');
    assert.equal(res.ok, true);
    assert.equal(res.normalized, '919876543210');

    const leadingZero = normalizeWhatsAppPhone('0091 9876543210');
    assert.equal(leadingZero.ok, true);
    assert.equal(leadingZero.normalized, '919876543210');
  });

  it('rejects missing, non-numeric, or incomplete phone numbers with clear error', () => {
    const empty = normalizeWhatsAppPhone('');
    assert.equal(empty.ok, false);
    assert.match(empty.error || '', /not configured/i);

    const alpha = normalizeWhatsAppPhone('+91-98765-ABCDE');
    assert.equal(alpha.ok, false);
    assert.match(alpha.error || '', /digits only/i);

    const incompleteIndian = normalizeWhatsAppPhone('9198765');
    assert.equal(incompleteIndian.ok, false);
    assert.match(incompleteIndian.error || '', /12 digits/i);
  });
});

describe('WhatsApp Cart Calculation & Message Generation', () => {
  it('calculates subtotal, delivery charge, and total accurately for multiple products and quantities', () => {
    // 2 * 450 + 1 * 890 = 1790 (< 2500 => 149 delivery) => total 1939
    const summary = calculateCartSummary(MULTI_ITEMS, TEST_SETTINGS, 0);
    assert.equal(summary.subtotal, 1790);
    assert.equal(summary.shipping, 149);
    assert.equal(summary.total, 1939);

    // Increase walnuts quantity to 2: 900 + 1780 = 2680 (>= 2500 => complimentary delivery)
    const highValueItems: CartItem[] = [
      MULTI_ITEMS[0],
      { ...MULTI_ITEMS[1], quantity: 2 },
    ];
    const freeSummary = calculateCartSummary(highValueItems, TEST_SETTINGS, 0);
    assert.equal(freeSummary.subtotal, 2680);
    assert.equal(freeSummary.shipping, 0);
    assert.equal(freeSummary.total, 2680);
  });

  it('generates a pre-filled WhatsApp order message and valid wa.me link with customer name, prices, subtotal, delivery, and total', () => {
    const summary = calculateCartSummary(MULTI_ITEMS, TEST_SETTINGS, 0);
    const message = buildWhatsAppOrderMessage({
      storeName: TEST_SETTINGS.storeName,
      customerName: 'Aarav Sharma',
      items: MULTI_ITEMS,
      subtotal: summary.subtotal,
      shipping: summary.shipping,
      deliveryChargeConfigured: TEST_SETTINGS.deliveryCharge,
      freeDeliveryThreshold: TEST_SETTINGS.freeDeliveryThreshold,
      total: summary.total,
    });

    assert.match(message, /Hello KashurKart!/);
    assert.match(message, /Customer Name: Aarav Sharma/);
    assert.match(message, /1\. Kashmiri Apples \(3 kg Crate\) - Quantity: 2 x ₹450 = ₹900/);
    assert.match(message, /2\. Kashmiri Walnuts \(500g Pack\) - Quantity: 1 x ₹890 = ₹890/);
    assert.match(message, /Order subtotal: ₹1,790/);
    assert.match(message, /Delivery charges: ₹149/);
    assert.match(message, /Estimated total: ₹1,939/);
    assert.match(message, /Please confirm product availability, delivery charges and final order details\./);

    const link = buildWhatsAppLink('+91 98765 43210', message, true);
    assert.equal(link.ok, true);
    assert.ok(link.url?.startsWith('https://wa.me/919876543210?text='));

    const parsed = new URL(link.url!);
    assert.equal(parsed.searchParams.get('text'), message);
  });

  it('generates product detail WhatsApp inquiry message and handles missing configuration cleanly', () => {
    const inquiry = buildWhatsAppProductInquiryMessage({
      storeName: 'KashurKart',
      productName: 'Pampore Mongra Saffron (Grade A1)',
      variantLabel: '5g Glass Jar',
      quantity: 3,
      unitPrice: 1650,
    });

    assert.match(inquiry, /Hello KashurKart!/);
    assert.match(inquiry, /Product: Pampore Mongra Saffron \(Grade A1\) \(5g Glass Jar\)/);
    assert.match(inquiry, /Quantity: 3/);
    assert.match(inquiry, /Price per unit: ₹1,650/);
    assert.match(inquiry, /Estimated item total: ₹4,950/);

    const missingPhone = buildWhatsAppLink('', inquiry, true);
    assert.equal(missingPhone.ok, false);
    assert.equal(missingPhone.url, null);
    assert.match(missingPhone.error || '', /not configured/i);

    const paused = buildWhatsAppLink('919876543210', inquiry, false);
    assert.equal(paused.ok, false);
    assert.equal(paused.url, null);
    assert.match(paused.error || '', /paused/i);
  });
});
