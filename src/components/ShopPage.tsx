import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { AppRoute, CategoryId, Product } from '../types';
import { CATEGORIES, formatINR } from '../data/products';
import { ProductCard } from './ProductCard';

interface ShopPageProps {
  products: Product[];
  initialCategory?: CategoryId | 'All';
  searchQuery?: string;
  initialOffersOnly?: boolean;
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';
type PriceBucket = 'all' | 'under-1000' | '1000-5000' | 'above-5000';

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  initialCategory = 'All',
  searchQuery = '',
  initialOffersOnly = false,
  onNavigate,
  onAddToCart,
  wishlistIds,
  onToggleWishlist,
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [priceBucket, setPriceBucket] = useState<PriceBucket>('all');
  const [offersOnly, setOffersOnly] = useState<boolean>(initialOffersOnly);

  React.useEffect(() => {
    setOffersOnly(initialOffersOnly);
  }, [initialOffersOnly]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = products.filter((product) => {
      if (initialCategory !== 'All' && product.category !== initialCategory) {
        return false;
      }
      if (offersOnly && !product.compareAtPrice && !product.specialOfferLabel) {
        return false;
      }
      if (priceBucket === 'under-1000' && product.price >= 1000) return false;
      if (
        priceBucket === '1000-5000' &&
        (product.price < 1000 || product.price > 5000)
      ) {
        return false;
      }
      if (priceBucket === 'above-5000' && product.price <= 5000) return false;

      if (q) {
        const searchable = `${product.name} ${product.category} ${product.origin} ${product.shortDescription}`.toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      return true;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [products, initialCategory, searchQuery, offersOnly, priceBucket, sortBy]);

  const clearAllFilters = () => {
    setPriceBucket('all');
    setOffersOnly(false);
    setSortBy('featured');
    onNavigate({ page: 'shop', category: 'All', search: '', offersOnly: false });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-8 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#4c5750] flex items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'home' })}
          className="hover:text-[#113124] underline-offset-4 hover:underline cursor-pointer"
        >
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: 'All', search: '' })}
          className="hover:text-[#113124] underline-offset-4 hover:underline cursor-pointer"
        >
          Shop
        </button>
        {initialCategory !== 'All' && (
          <>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#113124]">{initialCategory}</span>
          </>
        )}
      </nav>

      {/* Page Title & Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5DCC9]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#113124]">
            {offersOnly
              ? 'Special Offers & Harvest Deals'
              : initialCategory === 'All'
              ? 'All Kashmiri Treasures'
              : initialCategory}
          </h1>
          <p className="mt-1.5 text-sm text-[#4c5750]">
            {searchQuery.trim()
              ? `Showing ${filteredProducts.length} results for “${searchQuery.trim()}”`
              : `${filteredProducts.length} authentic products available`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="catalog-sort" className="text-xs font-medium text-[#4c5750] whitespace-nowrap">
            Sort by
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-lg px-3.5 py-2 text-sm text-[#17201B] focus:outline-none focus:ring-2 focus:ring-[#C49A3D] cursor-pointer"
          >
            <option value="featured">Featured Collection</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Main 2-Column Catalog Layout (Left Filters + Right Product Grid) */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Filter Sidebar */}
        <aside className="lg:col-span-3 bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-5 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5DCC9]">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#113124]">
              <SlidersHorizontal className="w-4 h-4 text-[#9E7A28]" />
              <span>Filter Collection</span>
            </div>
            {(initialCategory !== 'All' ||
              searchQuery.trim() ||
              priceBucket !== 'all' ||
              offersOnly) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-medium text-[#9E7A28] hover:text-[#113124] cursor-pointer"
              >
                Reset all
              </button>
            )}
          </div>

          {/* Categories */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#4c5750] mb-3">
              Category
            </h2>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'shop',
                    category: 'All',
                    search: searchQuery,
                    offersOnly,
                  })
                }
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                  initialCategory === 'All'
                    ? 'bg-[#113124] text-[#FAF7F0] font-medium'
                    : 'text-[#17201B] hover:bg-[#F2ECE0]'
                }`}
              >
                All Categories
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      page: 'shop',
                      category: cat.id,
                      search: searchQuery,
                      offersOnly,
                    })
                  }
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                    initialCategory === cat.id
                      ? 'bg-[#113124] text-[#FAF7F0] font-medium'
                      : 'text-[#17201B] hover:bg-[#F2ECE0]'
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="pt-4 border-t border-[#E5DCC9]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#4c5750] mb-3">
              Price Range
            </h2>
            <div className="space-y-2 text-sm">
              {[
                { id: 'all', label: 'All Prices' },
                { id: 'under-1000', label: `Under ${formatINR(1000)}` },
                { id: '1000-5000', label: `${formatINR(1000)} – ${formatINR(5000)}` },
                { id: 'above-5000', label: `Above ${formatINR(5000)}` },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-center gap-2.5 cursor-pointer text-[#17201B]"
                >
                  <input
                    type="radio"
                    name="price-bucket"
                    checked={priceBucket === opt.id}
                    onChange={() => setPriceBucket(opt.id as PriceBucket)}
                    className="accent-[#113124] w-4 h-4 cursor-pointer"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Special Offers Toggle */}
          <div className="pt-4 border-t border-[#E5DCC9]">
            <label className="flex items-center gap-2.5 cursor-pointer text-sm font-medium text-[#113124]">
              <input
                type="checkbox"
                checked={offersOnly}
                onChange={(e) => setOffersOnly(e.target.checked)}
                className="accent-[#113124] w-4 h-4 rounded cursor-pointer"
              />
              <span>Special Offers Only</span>
            </label>
          </div>
        </aside>

        {/* Right Product Results */}
        <div className="lg:col-span-9">
          {searchQuery.trim() && (
            <div className="mb-5 flex items-center justify-between bg-[#F2ECE0] border border-[#E5DCC9] px-4 py-2.5 rounded-lg text-sm">
              <div className="flex items-center gap-2 text-[#17201B]">
                <Search className="w-4 h-4 text-[#9E7A28]" />
                <span>
                  Filtered by search: <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'shop',
                    category: initialCategory,
                    search: '',
                    offersOnly,
                  })
                }
                className="text-xs font-semibold text-[#113124] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear search</span>
              </button>
            </div>
          )}

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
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
          ) : (
            <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-12 text-center">
              <h3 className="font-display text-2xl font-semibold text-[#113124]">
                No matching Kashmiri treasures found
              </h3>
              <p className="mt-2 text-sm text-[#4c5750] max-w-md mx-auto">
                Try clearing your search query or adjusting the price range and category
                filters to explore our full catalog.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 px-5 py-2.5 rounded-lg bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] text-sm font-semibold transition-colors cursor-pointer"
              >
                Show All Products
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
