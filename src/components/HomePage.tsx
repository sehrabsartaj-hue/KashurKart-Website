import React, { useState } from 'react';
import { ArrowRight, Star, ShieldCheck, Truck, Award, Copy, Check } from 'lucide-react';
import { AppRoute, CategoryId, Product } from '../types';
import {
  CATEGORIES,
  HERO_BANNER_IMAGE,
  SPECIAL_OFFERS,
  TESTIMONIALS,
} from '../data/products';
import { ProductCard } from './ProductCard';
import { ResilientImage } from './ResilientImage';

interface HomePageProps {
  products: Product[];
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  onNavigate,
  onAddToCart,
  wishlistIds,
  onToggleWishlist,
}) => {
  const [featuredFilter, setFeaturedFilter] = useState<CategoryId | 'All'>('All');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const featuredProducts =
    featuredFilter === 'All'
      ? products.filter((p) => p.featured).slice(0, 8)
      : products.filter((p) => p.category === featuredFilter).slice(0, 8);

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div>
      {/* 1. Large Promotional Hero Banner */}
      <section className="relative bg-[#113124] text-[#FAF7F0] overflow-hidden">
        <div className="relative max-w-[1440px] mx-auto min-h-[480px] lg:min-h-[540px] grid lg:grid-cols-12 items-stretch">
          {/* Left Editorial Hero Content */}
          <div className="lg:col-span-6 relative z-10 px-6 sm:px-10 lg:px-12 py-12 lg:py-16 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C982]">
              KashmirKart Heritage Storefront
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.08] tracking-tight text-[#FAF7F0] text-balance">
              Discover the Treasures of Kashmir.
            </h1>
            <p className="mt-4 text-base sm:text-[17px] text-[#FAF7F0]/85 leading-relaxed max-w-xl">
              Direct from Shopian apple orchards, Pampore saffron Karewas, and Srinagar
              artisan guilds. Authentic GI-tagged harvests and heirloom craftsmanship,
              delivered nationwide.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'All', search: '' })}
                className="px-6 py-3 rounded-lg bg-[#C49A3D] hover:bg-[#d3aa4c] text-[#0B2219] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Shop All Treasures</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', offersOnly: true })}
                className="px-6 py-3 rounded-lg border border-[#E5C982]/50 hover:border-[#E5C982] hover:bg-[#184231] text-[#FAF7F0] font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Seasonal Offers
              </button>
            </div>
          </div>

          {/* Right Atmospheric Showcase Image */}
          <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-full">
            <ResilientImage
              src={HERO_BANNER_IMAGE}
              alt="Authentic Kashmiri copper samovar, Pampore saffron jar, Ambri apples, walnuts, and emerald Pashmina shawl"
              fallbackTitle="Treasures of Kashmir"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[#113124] to-transparent"
            />
            <div
              aria-hidden="true"
              className="lg:hidden absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#113124] to-transparent"
            />
          </div>
        </div>

        {/* Provenance Strip */}
        <div className="bg-[#0B2219] border-t border-[#C49A3D]/25">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#FAF7F0]/90">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#C49A3D] shrink-0" />
              <span>GI-Tagged Pampore Saffron &amp; Handloom Authenticity</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#C49A3D] shrink-0" />
              <span>Chilled Express Orchard Dispatch Across India</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Award className="w-4 h-4 text-[#C49A3D] shrink-0" />
              <span>Direct Partnerships with 40+ Kashmiri Grower &amp; Artisan Guilds</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Product Category Section (All 6 Requested Categories) */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-12 lg:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7A28]">
              Curated Departments
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#113124]">
              Shop by Kashmiri Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'All', search: '' })}
            className="text-sm font-semibold text-[#113124] hover:text-[#9E7A28] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() =>
                onNavigate({ page: 'shop', category: category.id, search: '' })
              }
              className="group bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl overflow-hidden text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#C49A3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C49A3D]"
            >
              <div className="aspect-[4/3] w-full bg-[#F2ECE0] overflow-hidden">
                <ResilientImage
                  src={category.image}
                  alt={category.title}
                  fallbackTitle={category.title}
                  className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                    category.imageFocusClass || ''
                  }`}
                />
              </div>
              <div className="p-3.5">
                <h3 className="font-display text-lg font-semibold text-[#113124] group-hover:text-[#9E7A28] transition-colors leading-tight">
                  {category.title}
                </h3>
                <p className="mt-1 text-xs text-[#4c5750] truncate">
                  {category.itemCountLabel}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured Products in a 4-Column Desktop Grid */}
      <section className="bg-[#F2ECE0]/65 border-y border-[#E5DCC9]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7A28]">
                Signature Collection
              </p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#113124]">
                Featured Treasures
              </h2>
            </div>

            {/* Interactive Category Filter Buttons */}
            <div className="flex items-center gap-1.5 flex-wrap bg-[#FAF7F0] p-1.5 rounded-lg border border-[#E5DCC9]">
              <button
                type="button"
                onClick={() => setFeaturedFilter('All')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  featuredFilter === 'All'
                    ? 'bg-[#113124] text-[#FAF7F0]'
                    : 'text-[#4c5750] hover:text-[#113124]'
                }`}
              >
                All Featured
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFeaturedFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    featuredFilter === cat.id
                      ? 'bg-[#113124] text-[#FAF7F0]'
                      : 'text-[#4c5750] hover:text-[#113124]'
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          </div>

          {/* 4-Column Desktop Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={(id) => onNavigate({ page: 'product', productId: id })}
                onAddToCart={onAddToCart}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() =>
                onNavigate({
                  page: 'shop',
                  category: featuredFilter,
                  search: '',
                })
              }
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>
                {featuredFilter === 'All'
                  ? 'Explore Complete Catalog'
                  : `View All ${featuredFilter}`}
              </span>
              <ArrowRight className="w-4 h-4 text-[#E5C982]" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Special Offers Section */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-12 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7A28]">
              Seasonal Privileges
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#113124]">
              Special Offers &amp; Harvest Curations
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', offersOnly: true })}
            className="text-sm font-semibold text-[#113124] hover:text-[#9E7A28] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>See All Offers</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SPECIAL_OFFERS.map((offer) => (
            <div
              key={offer.id}
              className="bg-[#113124] text-[#FAF7F0] rounded-xl overflow-hidden border border-[#C49A3D]/30 flex flex-col justify-between"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#0B2219] relative">
                <ResilientImage
                  src={offer.image}
                  alt={offer.title}
                  fallbackTitle={offer.title}
                  className={`w-full h-full object-cover opacity-90 ${
                    offer.imageFocusClass || ''
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#113124] via-transparent to-transparent"
                />
                <span className="absolute bottom-3 left-5 text-xs font-semibold tracking-wide text-[#E5C982]">
                  {offer.discountBadge}
                </span>
              </div>

              <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#E5C982]/90">
                    {offer.eyebrow}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#FAF7F0] leading-snug">
                    {offer.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#FAF7F0]/80 leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'product', productId: offer.productId })
                    }
                    className="px-4 py-2.5 rounded-lg bg-[#C49A3D] hover:bg-[#d3aa4c] text-[#0B2219] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Shop This Offer
                  </button>

                  {offer.promoCode && (
                    <button
                      type="button"
                      onClick={() => handleCopyCode(offer.promoCode!)}
                      className="px-3.5 py-2.5 rounded-lg border border-[#E5C982]/40 hover:border-[#E5C982] text-xs font-medium text-[#FAF7F0] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedCode === offer.promoCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#E5C982]" />
                          <span>Copied {offer.promoCode}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#E5C982]" />
                          <span>Copy {offer.promoCode}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Customer Testimonials */}
      <section className="bg-[#FFFDF8] border-t border-[#E5DCC9]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-12 lg:py-16">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7A28]">
              Verified Patron Reviews
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#113124]">
              Trusted by Kitchens &amp; Collectors
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="bg-[#FAF7F0] border border-[#E5DCC9] rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#C49A3D]" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#C49A3D]" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm text-[#17201B] leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <footer className="pt-4 border-t border-[#E5DCC9]">
                  <p className="text-sm font-semibold text-[#113124]">{item.name}</p>
                  <p className="text-xs text-[#4c5750] mt-0.5">{item.roleAndLocation}</p>
                  <p className="text-xs font-medium text-[#9E7A28] mt-1">
                    Verified purchase: {item.purchasedItem}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
