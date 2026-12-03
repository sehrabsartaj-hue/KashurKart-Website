import React, { useState } from 'react';
import {
  Star,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Heart,
  ShieldCheck,
  Truck,
  ArrowLeft,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import { AppRoute, Product, StoreSettings } from '../types';
import { formatINR } from '../data/products';
import {
  buildWhatsAppLink,
  buildWhatsAppProductInquiryMessage,
} from '../lib/whatsapp';
import { ProductCard } from './ProductCard';
import { ResilientImage } from './ResilientImage';

interface ProductDetailPageProps {
  products: Product[];
  productId: string;
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  storeSettings: StoreSettings;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  products,
  productId,
  onNavigate,
  onAddToCart,
  wishlistIds,
  onToggleWishlist,
  storeSettings,
}) => {
  const product = products.find((p) => p.id === productId) || products[0];
  const [selectedVariantId, setSelectedVariantId] = useState(
    product?.variants[0]?.id || 'standard'
  );
  const [quantity, setQuantity] = useState(1);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);

  React.useEffect(() => {
    if (!product) return;
    setSelectedVariantId(product.variants[0]?.id || 'standard');
    setQuantity(1);
    setActiveGalleryIdx(0);
    setAddedFeedback(false);
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-10">
          <h1 className="font-display text-3xl font-semibold text-[#113124]">
            Product Currently Unavailable
          </h1>
          <p className="mt-2 text-sm text-[#4c5750]">
            This item is not published right now. Explore other Kashmiri treasures in our catalog.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'All', search: '' })}
            className="mt-6 px-6 py-2.5 rounded-lg bg-[#113124] text-[#FAF7F0] text-sm font-semibold cursor-pointer"
          >
            Browse All Treasures
          </button>
        </div>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const isAvailable = product.inStock && product.stock > 0;

  const gallery =
    product.galleryImages?.length
      ? product.galleryImages
      : product.images?.length
      ? product.images.map((src, idx) => ({
          src,
          focusClass: idx === 0 ? product.imageFocusClass : undefined,
          label: `View ${idx + 1}`,
        }))
      : [{ src: product.image, focusClass: product.imageFocusClass, label: product.name }];

  const activeMedia = gallery[activeGalleryIdx] || gallery[0];

  const relatedProducts = products.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const isWishlisted = wishlistIds.includes(product.id);

  const handleAdd = () => {
    if (!isAvailable) return;
    onAddToCart(product, activeVariant.id, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    if (!isAvailable) return;
    onAddToCart(product, activeVariant.id, quantity);
    onNavigate({ page: 'checkout' });
  };

  const whatsappInquiryMessage = buildWhatsAppProductInquiryMessage({
    storeName: storeSettings.storeName,
    productName: product.name,
    variantLabel: activeVariant.label,
    quantity,
    unitPrice: activeVariant.price,
  });
  const whatsappLink = buildWhatsAppLink(
    storeSettings.whatsappPhone,
    whatsappInquiryMessage,
    storeSettings.whatsappEnabled
  );

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-8 lg:py-12">
      {/* Breadcrumb & Back link */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <nav aria-label="Breadcrumb" className="text-xs text-[#4c5750] flex items-center gap-2">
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
            onClick={() =>
              onNavigate({ page: 'shop', category: product.category, search: '' })
            }
            className="hover:text-[#113124] hover:underline cursor-pointer"
          >
            {product.category}
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#113124] truncate max-w-[260px]">
            {product.name}
          </span>
        </nav>

        <button
          type="button"
          onClick={() =>
            onNavigate({ page: 'shop', category: product.category, search: '' })
          }
          className="text-xs font-semibold text-[#113124] hover:text-[#9E7A28] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {product.category}</span>
        </button>
      </div>

      {/* Main 2-Column Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Product Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
          <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F2ECE0] border border-[#E5DCC9]">
            <ResilientImage
              src={activeMedia.src}
              alt={`${product.name} — ${activeMedia.label}`}
              fallbackTitle={product.name}
              className={`w-full h-full object-cover ${activeMedia.focusClass || ''}`}
            />
          </div>

          {gallery.length > 1 && (
            <div className="flex items-center gap-3">
              {gallery.map((media, idx) => (
                <button
                  key={media.label}
                  type="button"
                  onClick={() => setActiveGalleryIdx(idx)}
                  className={`w-24 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors cursor-pointer ${
                    idx === activeGalleryIdx
                      ? 'border-[#113124]'
                      : 'border-[#E5DCC9] opacity-75 hover:opacity-100'
                  }`}
                >
                  <ResilientImage
                    src={media.src}
                    alt={media.label}
                    className={`w-full h-full object-cover ${media.focusClass || ''}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7A28]">
              {product.category} · {product.origin}
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#113124] leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#4c5750]">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-[#C49A3D] text-[#C49A3D]" />
                <span className="font-semibold text-[#17201B] tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
              </div>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.reviewCount} verified reviews</span>
              <span aria-hidden="true">·</span>
              {isAvailable ? (
                <span className="font-medium text-[#215741] tabular-nums">
                  In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="font-medium text-red-700">Out of Stock</span>
              )}
            </div>
          </div>

          {/* Dynamic Price Display */}
          <div className="pb-5 border-b border-[#E5DCC9] flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#113124] tabular-nums">
              {formatINR(activeVariant.price)}
            </span>
            {activeVariant.compareAtPrice && (
              <>
                <span className="text-base text-[#4c5750] line-through tabular-nums">
                  {formatINR(activeVariant.compareAtPrice)}
                </span>
                <span className="text-xs font-semibold text-[#9E7A28]">
                  Save{' '}
                  {Math.round(
                    ((activeVariant.compareAtPrice - activeVariant.price) /
                      activeVariant.compareAtPrice) *
                      100
                  )}
                  %
                </span>
              </>
            )}
          </div>

          <p className="text-sm sm:text-[15px] text-[#17201B]/90 leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selector */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4c5750] mb-2.5">
              Select Pack / Size
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((variant) => {
                const selected = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#113124] text-[#FAF7F0] border-[#113124]'
                        : 'bg-[#FAF7F0] text-[#17201B] border-[#E5DCC9] hover:border-[#C49A3D]'
                    }`}
                  >
                    <span>{variant.label}</span>
                    <span
                      className={`ml-2 text-xs tabular-nums ${
                        selected ? 'text-[#E5C982]' : 'text-[#4c5750]'
                      }`}
                    >
                      {formatINR(variant.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Primary Purchase CTAs */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              {/* Quantity Stepper */}
              <div className="inline-flex items-center border border-[#E5DCC9] rounded-lg bg-[#FAF7F0]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-[#17201B] hover:text-[#113124] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="p-3 text-[#17201B] hover:text-[#113124] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                type="button"
                disabled={!isAvailable}
                onClick={handleAdd}
                className={`flex-1 min-w-[180px] py-3 px-6 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  !isAvailable
                    ? 'bg-[#E5DCC9] text-[#4c5750] cursor-not-allowed'
                    : 'bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] cursor-pointer'
                }`}
              >
                {!isAvailable ? (
                  <span>Currently Out of Stock</span>
                ) : addedFeedback ? (
                  <>
                    <Check className="w-4 h-4 text-[#E5C982]" />
                    <span>Added to Shopping Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-[#E5C982]" />
                    <span>
                      Add to Cart · {formatINR(activeVariant.price * quantity)}
                    </span>
                  </>
                )}
              </button>

              {/* Wishlist Toggle */}
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from saved items' : 'Save item'}
                className="p-3 rounded-lg border border-[#E5DCC9] hover:border-[#C49A3D] bg-[#FAF7F0] text-[#113124] cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? 'fill-[#C49A3D] text-[#C49A3D]' : ''
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleBuyNow}
              className={`w-full py-3 px-6 rounded-lg text-sm font-semibold transition-colors ${
                !isAvailable
                  ? 'bg-[#F2ECE0] text-[#4c5750] cursor-not-allowed'
                  : 'bg-[#C49A3D] hover:bg-[#d3aa4c] text-[#0B2219] cursor-pointer'
              }`}
            >
              Buy Now — Proceed to Express Checkout
            </button>

            {whatsappLink.ok && whatsappLink.url ? (
              <a
                href={whatsappLink.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWhatsappError(null)}
                className="w-full py-3 px-6 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Contact / Order on WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setWhatsappError(
                    whatsappLink.error ||
                      'WhatsApp Business phone number is not configured.'
                  )
                }
                className="w-full py-3 px-6 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Contact / Order on WhatsApp</span>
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
          </div>

          {/* Provenance Highlights & Specifications */}
          <div className="pt-5 border-t border-[#E5DCC9] space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#4c5750]">
              Specifications &amp; Provenance
            </h2>
            <ul className="space-y-2 text-sm text-[#17201B]">
              {(product.specifications && product.specifications.length > 0
                ? product.specifications
                : product.highlights
              ).map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#215741] shrink-0 mt-0.5" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Delivery Notes */}
          <div className="pt-4 border-t border-[#E5DCC9] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#4c5750]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#9E7A28] shrink-0" />
              <span>Free delivery over ₹2,500 · 3–5 day dispatch</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#9E7A28] shrink-0" />
              <span>100% authentic Kashmiri origin guarantee</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Reviews Section */}
      {product.reviews.length > 0 && (
        <section className="mt-14 pt-10 border-t border-[#E5DCC9]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#113124] mb-6">
            Customer Reviews
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {product.reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#113124]">{rev.author}</p>
                    <p className="text-xs text-[#4c5750]">
                      {rev.location} · {rev.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#C49A3D] text-[#C49A3D]" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-sm text-[#17201B] leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 pt-10 border-t border-[#E5DCC9]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#113124] mb-6">
            More from {product.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onSelectProduct={(id) => onNavigate({ page: 'product', productId: id })}
                onAddToCart={onAddToCart}
                isWishlisted={wishlistIds.includes(item.id)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
