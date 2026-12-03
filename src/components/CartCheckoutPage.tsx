import React, { useState } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Tag,
  ShoppingBag,
  CreditCard,
  Smartphone,
  Banknote,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import { AppRoute, CartItem, OrderRecord, StoreSettings } from '../types';
import { formatINR } from '../data/products';
import {
  buildWhatsAppLink,
  buildWhatsAppOrderMessage,
  calculateCartSummary,
} from '../lib/whatsapp';
import { ResilientImage } from './ResilientImage';

interface CartCheckoutPageProps {
  mode: 'cart' | 'checkout';
  items: CartItem[];
  onUpdateQuantity: (productId: string, variantId: string, quantity: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onPlaceOrder: (order: OrderRecord) => Promise<void>;
  onNavigate: (route: AppRoute) => void;
  defaultProfile: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
  };
  storeSettings: StoreSettings;
}

export const CartCheckoutPage: React.FC<CartCheckoutPageProps> = ({
  mode,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onNavigate,
  defaultProfile,
  storeSettings,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [fullName, setFullName] = useState(defaultProfile.fullName);
  const [whatsappCustomerName, setWhatsappCustomerName] = useState(
    defaultProfile.fullName
  );
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const [whatsappOpenedNotice, setWhatsappOpenedNotice] = useState(false);

  const [email, setEmail] = useState(defaultProfile.email);
  const [phone, setPhone] = useState(defaultProfile.phone);
  const [address, setAddress] = useState(defaultProfile.address);
  const [city, setCity] = useState(defaultProfile.city);
  const [stateName, setStateName] = useState(defaultProfile.state);
  const [postalCode, setPostalCode] = useState(defaultProfile.postalCode);
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'UPI' | 'Cash on Delivery'>('Card');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const rawSubtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const promoDiscount =
    appliedPromo === 'KASHMIR10' ? Math.round(rawSubtotal * 0.1) : 0;
  const { subtotal, discount, shipping, total } = calculateCartSummary(
    items,
    storeSettings,
    promoDiscount
  );

  const whatsappMessage = buildWhatsAppOrderMessage({
    storeName: storeSettings.storeName,
    customerName: whatsappCustomerName,
    items,
    subtotal,
    discount,
    promoCode: appliedPromo,
    shipping,
    deliveryChargeConfigured: storeSettings.deliveryCharge,
    freeDeliveryThreshold: storeSettings.freeDeliveryThreshold,
    total,
  });
  const whatsappLink = buildWhatsAppLink(
    storeSettings.whatsappPhone,
    whatsappMessage,
    storeSettings.whatsappEnabled
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'KASHMIR10') {
      setAppliedPromo('KASHMIR10');
      setPromoError(null);
    } else {
      setPromoError('Invalid code. Try KASHMIR10 for 10% off.');
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errors: Record<string, string> = {};
    if (!fullName.trim()) errors.fullName = 'Please enter your full name.';
    if (!email.trim() || !email.includes('@')) errors.email = 'Please enter a valid email address.';
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      errors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (!address.trim()) errors.address = 'Please enter your street address.';
    if (!city.trim()) errors.city = 'Please enter your city.';
    if (!stateName.trim()) errors.state = 'Please enter your state.';
    if (!postalCode.trim() || postalCode.trim().length < 5) {
      errors.postalCode = 'Please enter a valid postal code.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    const orderNumber = `KK-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = new Date();
    const deliveryDate = new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000);

    const order: OrderRecord = {
      orderNumber,
      createdAt: today.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      status: 'Pending',
      customer: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        state: stateName.trim(),
        postalCode: postalCode.trim(),
      },
      paymentMethod,
      items: [...items],
      subtotal,
      discount,
      promoCode: appliedPromo || undefined,
      shipping,
      total,
      estimatedDelivery: deliveryDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    setSubmittingOrder(true);
    try {
      await onPlaceOrder(order);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit order. Please try again.'
      );
    } finally {
      setSubmittingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-16 text-center">
        <div className="max-w-md mx-auto bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-10">
          <ShoppingBag className="w-10 h-10 text-[#9E7A28] mx-auto mb-4" />
          <h1 className="font-display text-3xl font-semibold text-[#113124]">
            Your Shopping Cart is Empty
          </h1>
          <p className="mt-2 text-sm text-[#4c5750]">
            Add Kashmiri saffron, Shopian apples, dry fruits, or handwoven crafts before
            proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'All', search: '' })}
            className="mt-6 px-6 py-3 rounded-lg bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] text-sm font-semibold transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-8 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#4c5750] flex items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'home' })}
          className="hover:text-[#113124] hover:underline cursor-pointer"
        >
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'cart' })}
          className={`hover:text-[#113124] hover:underline cursor-pointer ${
            mode === 'cart' ? 'font-medium text-[#113124]' : ''
          }`}
        >
          Shopping Cart
        </button>
        {mode === 'checkout' && (
          <>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#113124]">Checkout</span>
          </>
        )}
      </nav>

      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#113124] mb-8">
        {mode === 'cart' ? 'Shopping Cart' : 'Secure Checkout'}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items OR Checkout Form */}
        <div className="lg:col-span-7 space-y-6">
          {mode === 'cart' ? (
            <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl divide-y divide-[#E5DCC9]">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'product', productId: item.productId })
                    }
                    className="w-28 aspect-[4/3] rounded-lg overflow-hidden bg-[#F2ECE0] shrink-0 cursor-pointer"
                  >
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      className={`w-full h-full object-cover ${item.imageFocusClass || ''}`}
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#9E7A28]">
                      {item.category}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'product', productId: item.productId })
                      }
                      className="text-base font-semibold text-[#113124] hover:underline text-left cursor-pointer"
                    >
                      {item.name}
                    </button>
                    <p className="text-xs text-[#4c5750] mt-0.5">
                      {item.variantLabel} · Unit price {formatINR(item.unitPrice)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5">
                    <div className="inline-flex items-center border border-[#E5DCC9] rounded-lg bg-[#FAF7F0]">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(
                            item.productId,
                            item.variantId,
                            item.quantity - 1
                          )
                        }
                        aria-label="Decrease quantity"
                        className="p-2 text-[#17201B] hover:text-[#113124] cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(
                            item.productId,
                            item.variantId,
                            item.quantity + 1
                          )
                        }
                        aria-label="Increase quantity"
                        className="p-2 text-[#17201B] hover:text-[#113124] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <span className="text-base font-bold text-[#113124] tabular-nums min-w-[78px] text-right">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.variantId)}
                      aria-label={`Remove ${item.name}`}
                      className="p-2 text-[#4c5750] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form
              id="checkout-order-form"
              onSubmit={handleCheckoutSubmit}
              className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 sm:p-8 space-y-6"
              noValidate
            >
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#113124]">
                  1. Contact &amp; Shipping Details
                </h2>
                <p className="text-xs text-[#4c5750] mt-1">
                  Enter your delivery address for cold-chain or insured courier dispatch.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-fullName"
                    className="block text-xs font-semibold text-[#17201B] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm text-[#17201B] focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                  />
                  {formErrors.fullName && (
                    <p className="mt-1 text-xs text-red-700">{formErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-semibold text-[#17201B] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm text-[#17201B] focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                  />
                  {formErrors.email && (
                    <p className="mt-1 text-xs text-red-700">{formErrors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-semibold text-[#17201B] mb-1.5"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm text-[#17201B] focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                  />
                  {formErrors.phone && (
                    <p className="mt-1 text-xs text-red-700">{formErrors.phone}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-semibold text-[#17201B] mb-1.5"
                  >
                    Street Address / Apartment
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat No., Street, Landmark"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm text-[#17201B] focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                  />
                  {formErrors.address && (
                    <p className="mt-1 text-xs text-red-700">{formErrors.address}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-semibold text-[#17201B] mb-1.5"
                  >
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New Delhi"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm text-[#17201B] focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                  />
                  {formErrors.city && (
                    <p className="mt-1 text-xs text-red-700">{formErrors.city}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="checkout-state"
                      className="block text-xs font-semibold text-[#17201B] mb-1.5"
                    >
                      State
                    </label>
                    <input
                      id="checkout-state"
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="Delhi"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm text-[#17201B] focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                    />
                    {formErrors.state && (
                      <p className="mt-1 text-xs text-red-700">{formErrors.state}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-postalCode"
                      className="block text-xs font-semibold text-[#17201B] mb-1.5"
                    >
                      PIN Code
                    </label>
                    <input
                      id="checkout-postalCode"
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="110001"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm text-[#17201B] focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                    />
                    {formErrors.postalCode && (
                      <p className="mt-1 text-xs text-red-700">
                        {formErrors.postalCode}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="pt-5 border-t border-[#E5DCC9]">
                <h2 className="font-display text-2xl font-semibold text-[#113124] mb-3">
                  2. Payment Method
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'Card', label: 'Credit / Debit Card', icon: CreditCard },
                    { id: 'UPI', label: 'UPI Instant Pay', icon: Smartphone },
                    { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: Banknote },
                  ].map((method) => {
                    const Icon = method.icon;
                    const active = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() =>
                          setPaymentMethod(method.id as 'Card' | 'UPI' | 'Cash on Delivery')
                        }
                        className={`p-3.5 rounded-lg border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#113124] text-[#FAF7F0] border-[#113124]'
                            : 'bg-[#FAF7F0] text-[#17201B] border-[#E5DCC9] hover:border-[#C49A3D]'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-[#E5C982]' : 'text-[#9E7A28]'
                          }`}
                        />
                        <span className="text-xs font-semibold">{method.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Right Column: Order Summary */}
        <aside className="lg:col-span-5 bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 sm:p-7 space-y-5 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl font-semibold text-[#113124]">
            Order Summary
          </h2>

          {mode === 'checkout' && (
            <div className="divide-y divide-[#E5DCC9] max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#17201B] truncate">{item.name}</p>
                    <p className="text-xs text-[#4c5750]">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-[#113124] tabular-nums shrink-0">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Promo Code Input */}
          <form onSubmit={handleApplyPromo} className="pt-2">
            <label
              htmlFor="promo-code-input"
              className="block text-xs font-semibold text-[#4c5750] mb-1.5"
            >
              Promo Code (try KASHMIR10)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#9E7A28] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="promo-code-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter code"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg border border-[#113124] text-[#113124] hover:bg-[#F2ECE0] text-xs font-semibold transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>
            {promoError && <p className="mt-1.5 text-xs text-red-700">{promoError}</p>}
            {appliedPromo && (
              <p className="mt-1.5 text-xs font-medium text-[#215741]">
                Code {appliedPromo} applied — 10% seasonal savings included.
              </p>
            )}
          </form>

          {/* Price Breakdown */}
          <div className="pt-4 border-t border-[#E5DCC9] space-y-2.5 text-sm">
            <div className="flex justify-between text-[#4c5750]">
              <span>Subtotal</span>
              <span className="font-medium text-[#17201B] tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#215741]">
                <span>Seasonal Discount ({appliedPromo})</span>
                <span className="font-semibold tabular-nums">
                  -{formatINR(discount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#4c5750]">
              <span>Express Delivery</span>
              <span className="font-medium text-[#17201B] tabular-nums">
                {shipping === 0 ? 'Complimentary' : formatINR(shipping)}
              </span>
            </div>
            <div className="pt-3 border-t border-[#E5DCC9] flex justify-between items-baseline">
              <span className="text-base font-semibold text-[#113124]">Total</span>
              <span className="text-2xl font-bold text-[#113124] tabular-nums">
                {formatINR(total)}
              </span>
            </div>
          </div>

          {mode === 'cart' ? (
            <div className="space-y-4 pt-1">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'checkout' })}
                className="w-full py-3.5 px-6 rounded-lg bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4 text-[#E5C982]" />
              </button>

              {/* WhatsApp Business Ordering Section */}
              <div className="pt-4 border-t border-[#E5DCC9] space-y-3">
                <div>
                  <label
                    htmlFor="whatsapp-customer-name"
                    className="block text-xs font-semibold text-[#17201B] mb-1.5"
                  >
                    Your Name (Optional for WhatsApp Order)
                  </label>
                  <input
                    id="whatsapp-customer-name"
                    type="text"
                    value={whatsappCustomerName}
                    onChange={(e) => setWhatsappCustomerName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm text-[#17201B] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                  />
                </div>

                {whatsappLink.ok && whatsappLink.url ? (
                  <a
                    href={whatsappLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      setWhatsappError(null);
                      setWhatsappOpenedNotice(true);
                    }}
                    className="w-full py-3.5 px-6 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-bold flex items-center justify-center gap-2.5 shadow-sm transition-colors"
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" />
                    <span>Order on WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setWhatsappOpenedNotice(false);
                      setWhatsappError(
                        whatsappLink.error ||
                          'WhatsApp Business phone number is not configured.'
                      );
                    }}
                    className="w-full py-3.5 px-6 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-bold flex items-center justify-center gap-2.5 shadow-sm transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" />
                    <span>Order on WhatsApp</span>
                  </button>
                )}

                {whatsappError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{whatsappError}</span>
                  </div>
                )}

                {whatsappOpenedNotice && (
                  <p className="p-3 rounded-lg bg-[#16A34A]/10 border border-[#16A34A]/25 text-xs text-[#113124] leading-relaxed">
                    WhatsApp opened with your order summary. Review and manually send the
                    message in WhatsApp — your cart remains saved here until confirmed.
                  </p>
                )}

                <p className="text-[11px] text-[#4c5750] text-center">
                  Opens WhatsApp with a pre-filled order message for you to review and send.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {submitError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {submitError}
                </p>
              )}
              <button
                type="submit"
                disabled={submittingOrder}
                form="checkout-order-form"
                className="w-full py-3.5 px-6 rounded-lg bg-[#C49A3D] hover:bg-[#d3aa4c] disabled:opacity-60 text-[#0B2219] text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>
                  {submittingOrder ? 'Submitting Order...' : `Place Order · ${formatINR(total)}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-[#4c5750] justify-center pt-1">
            <ShieldCheck className="w-4 h-4 text-[#9E7A28] shrink-0" />
            <span>Demo checkout — no real card charge is processed</span>
          </div>
        </aside>
      </div>
    </div>
  );
};
