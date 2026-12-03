import React, { useState } from 'react';
import { Star, Heart, Check, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { formatINR } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelectProduct,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
}) => {
  const [justAdded, setJustAdded] = useState(false);
  const defaultVariant = product.variants[0];
  const isAvailable = product.inStock && product.stock > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAvailable) return;
    onAddToCart(product, defaultVariant.id, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:border-[#C49A3D]/60">
      {/* Product Image Area (4:3 uniform aspect ratio) */}
      <div className="relative aspect-[4/3] w-full bg-[#F2ECE0] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelectProduct(product.id)}
          className="w-full h-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C49A3D]"
          aria-label={`View details for ${product.name}`}
        >
          <ResilientImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.name}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              product.imageFocusClass || ''
            }`}
          />
        </button>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.name} from saved items` : `Save ${product.name}`}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FFFDF8]/90 backdrop-blur-xs border border-[#E5DCC9] flex items-center justify-center text-[#17201B] hover:text-[#113124] hover:border-[#C49A3D] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? 'fill-[#C49A3D] text-[#C49A3D]' : 'text-[#4c5750]'
            }`}
          />
        </button>

        {/* Single Subtle Text Callout if Special Offer or Out of Stock */}
        {!isAvailable ? (
          <span className="absolute bottom-3 left-3 bg-[#17201B]/90 text-[#FAF7F0] text-[11px] font-medium tracking-wide px-2.5 py-1 rounded">
            Out of Stock
          </span>
        ) : product.specialOfferLabel ? (
          <span className="absolute bottom-3 left-3 bg-[#113124]/92 text-[#E5C982] text-[11px] font-medium tracking-wide px-2.5 py-1 rounded">
            {product.specialOfferLabel}
          </span>
        ) : null}
      </div>

      {/* Product Metadata & Action */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          {/* Unboxed Metadata Line */}
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#9E7A28] truncate">
            {product.category}
          </p>

          <button
            type="button"
            onClick={() => onSelectProduct(product.id)}
            className="mt-1 text-left w-full cursor-pointer focus-visible:outline-none"
          >
            <h3 className="font-sans text-[15px] font-semibold text-[#17201B] group-hover:text-[#113124] leading-snug line-clamp-2 min-h-[2.625rem]">
              {product.name}
            </h3>
          </button>

          <p className="mt-1 text-xs text-[#4c5750] truncate">{product.origin}</p>

          {/* Rating Line */}
          <div className="mt-2 flex items-center gap-1.5 text-xs text-[#4c5750]">
            <Star className="w-3.5 h-3.5 fill-[#C49A3D] text-[#C49A3D] shrink-0" />
            <span className="font-semibold text-[#17201B] tabular-nums">
              {product.rating.toFixed(1)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{product.reviewCount} reviews</span>
          </div>
        </div>

        {/* Bottom Price + Add to Cart Row */}
        <div className="pt-3 border-t border-[#E5DCC9]/70 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="text-[16px] font-bold text-[#113124] tabular-nums">
                {formatINR(defaultVariant.price)}
              </span>
              {defaultVariant.compareAtPrice && (
                <span className="text-xs text-[#4c5750]/80 line-through tabular-nums">
                  {formatINR(defaultVariant.compareAtPrice)}
                </span>
              )}
            </div>
            <span className="text-[11px] text-[#4c5750] truncate">
              {defaultVariant.label}
            </span>
          </div>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleQuickAdd}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C49A3D] ${
              !isAvailable
                ? 'bg-[#E5DCC9] text-[#4c5750] cursor-not-allowed'
                : justAdded
                ? 'bg-[#215741] text-[#FAF7F0] cursor-pointer'
                : 'bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] cursor-pointer'
            }`}
          >
            {!isAvailable ? (
              <span>Unavailable</span>
            ) : justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#E5C982]" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 text-[#E5C982]" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
