import React, { useState } from 'react';
import { Package, Heart, User, Check } from 'lucide-react';
import { AppRoute, OrderRecord, Product } from '../types';
import { formatINR } from '../data/products';
import { ProductCard } from './ProductCard';

interface AccountPageProps {
  products: Product[];
  orders: OrderRecord[];
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
  onNavigate: (route: AppRoute) => void;
  profile: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
  };
  onSaveProfile: (next: AccountPageProps['profile']) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  products,
  orders,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onNavigate,
  profile,
  onSaveProfile,
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist' | 'profile'>('orders');
  const [draft, setDraft] = useState(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-8 lg:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DCC9]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7A28]">
            Patron Account
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#113124]">
            Welcome, {profile.fullName || 'Guest Collector'}
          </h1>
        </div>

        {/* Account Section Tabs */}
        <div className="flex items-center gap-1.5 bg-[#F2ECE0] p-1.5 rounded-lg border border-[#E5DCC9]">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#113124] text-[#FAF7F0]'
                : 'text-[#4c5750] hover:text-[#113124]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Orders ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wishlist')}
            className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'wishlist'
                ? 'bg-[#113124] text-[#FAF7F0]'
                : 'text-[#4c5750] hover:text-[#113124]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Saved ({savedProducts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-[#113124] text-[#FAF7F0]'
                : 'text-[#4c5750] hover:text-[#113124]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Shipping Profile</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {activeTab === 'orders' && (
          <div className="space-y-5">
            {orders.length === 0 ? (
              <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-10 text-center">
                <p className="font-display text-2xl font-semibold text-[#113124]">
                  No orders placed yet
                </p>
                <p className="mt-2 text-sm text-[#4c5750]">
                  Your completed KashurKart checkout receipts will appear here.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop', category: 'All', search: '' })}
                  className="mt-5 px-5 py-2.5 rounded-lg bg-[#113124] text-[#FAF7F0] text-sm font-semibold cursor-pointer"
                >
                  Explore Treasures
                </button>
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.orderNumber}
                  className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5DCC9]">
                    <div className="flex flex-wrap items-center gap-6 text-sm">
                      <div>
                        <p className="text-xs text-[#4c5750]">Order Number</p>
                        <p className="font-semibold text-[#113124] tabular-nums">
                          #{ord.orderNumber}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#4c5750]">Placed On</p>
                        <p className="font-medium text-[#17201B]">{ord.createdAt}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#4c5750]">Status</p>
                        <p className="font-medium text-[#215741]">{ord.status}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-[#4c5750]">Order Total</p>
                      <p className="text-lg font-bold text-[#113124] tabular-nums">
                        {formatINR(ord.total)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    {ord.items.map((item) => (
                      <div
                        key={`${item.productId}-${item.variantId}`}
                        className="flex items-center justify-between bg-[#FAF7F0] px-3.5 py-2.5 rounded-lg border border-[#E5DCC9]/70"
                      >
                        <span className="font-medium text-[#17201B] truncate pr-3">
                          {item.name} ({item.variantLabel}) × {item.quantity}
                        </span>
                        <span className="font-semibold text-[#113124] tabular-nums shrink-0">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div>
            {savedProducts.length === 0 ? (
              <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-10 text-center">
                <p className="font-display text-2xl font-semibold text-[#113124]">
                  No saved items yet
                </p>
                <p className="mt-2 text-sm text-[#4c5750]">
                  Click the heart icon on any product to save it here for later.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {savedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelectProduct={(id) =>
                      onNavigate({ page: 'product', productId: id })
                    }
                    onAddToCart={onAddToCart}
                    isWishlisted={true}
                    onToggleWishlist={onToggleWishlist}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <form
            onSubmit={handleSave}
            className="max-w-2xl bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-2xl font-semibold text-[#113124]">
              Saved Delivery Profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Phone
                </label>
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  value={draft.address}
                  onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                    State
                  </label>
                  <input
                    type="text"
                    value={draft.state}
                    onChange={(e) => setDraft({ ...draft, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    value={draft.postalCode}
                    onChange={(e) => setDraft({ ...draft, postalCode: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] text-sm font-semibold cursor-pointer"
              >
                Save Delivery Profile
              </button>
              {savedNotice && (
                <span className="text-xs font-medium text-[#215741] flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  Profile updated
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
