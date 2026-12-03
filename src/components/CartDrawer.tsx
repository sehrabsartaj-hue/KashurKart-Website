import React from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { AppRoute, CartItem, StoreSettings } from '../types';
import { formatINR } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, variantId: string, quantity: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onNavigate: (route: AppRoute) => void;
  storeSettings: StoreSettings;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
  storeSettings,
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const freeThreshold = storeSettings.freeDeliveryThreshold;
  const remainingForFreeShipping =
    freeThreshold > 0 ? Math.max(0, freeThreshold - subtotal) : 0;
  const progressPercent =
    freeThreshold > 0 ? Math.min(100, (subtotal / freeThreshold) * 100) : 100;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0B2219]/60 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-[#FAF7F0] text-[#17201B] h-full shadow-2xl border-l border-[#E5DCC9] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 bg-[#113124] text-[#FAF7F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E5C982]" />
            <h2 className="font-display text-2xl font-semibold">Your Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="p-1.5 rounded-lg hover:bg-[#184231] text-[#FAF7F0] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && freeThreshold > 0 && (
          <div className="px-6 py-3 bg-[#F2ECE0] border-b border-[#E5DCC9]">
            <p className="text-xs font-medium text-[#113124]">
              {remainingForFreeShipping === 0
                ? 'Your order qualifies for complimentary express delivery.'
                : `Add ${formatINR(remainingForFreeShipping)} more for complimentary express delivery.`}
            </p>
            <div className="mt-2 h-1.5 w-full bg-[#E5DCC9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#113124] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 text-[#9E7A28] mx-auto mb-3 opacity-80" />
              <p className="font-display text-2xl font-semibold text-[#113124]">
                Your bag is empty
              </p>
              <p className="mt-2 text-sm text-[#4c5750]">
                Explore Pampore saffron, Shopian apples, walnuts, and heritage crafts.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ page: 'shop', category: 'All', search: '' });
                }}
                className="mt-6 px-5 py-2.5 rounded-lg bg-[#113124] text-[#FAF7F0] text-sm font-semibold hover:bg-[#184231] transition-colors cursor-pointer"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-3.5 flex gap-3.5"
              >
                <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F2ECE0] shrink-0">
                  <ResilientImage
                    src={item.image}
                    alt={item.name}
                    className={`w-full h-full object-cover ${item.imageFocusClass || ''}`}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate({ page: 'product', productId: item.productId });
                      }}
                      className="text-sm font-semibold text-[#113124] hover:underline text-left line-clamp-1 cursor-pointer"
                    >
                      {item.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.variantId)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#4c5750] hover:text-red-700 p-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-[#4c5750] mt-0.5">{item.variantLabel}</p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E5DCC9] rounded-md bg-[#FAF7F0]">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(item.productId, item.variantId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#17201B] hover:text-[#113124] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(item.productId, item.variantId, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#17201B] hover:text-[#113124] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-[#113124] tabular-nums">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {items.length > 0 && (
          <div className="p-6 bg-[#FFFDF8] border-t border-[#E5DCC9] space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#4c5750]">Subtotal</span>
              <span className="text-lg font-bold text-[#113124] tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#4c5750]">
              Promo codes (try <strong>KASHMIR10</strong>) and taxes are calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ page: 'cart' });
                }}
                className="py-2.5 px-4 rounded-lg border border-[#113124] text-[#113124] hover:bg-[#F2ECE0] text-sm font-semibold transition-colors cursor-pointer"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ page: 'checkout' });
                }}
                className="py-2.5 px-4 rounded-lg bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4 text-[#E5C982]" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
