import React, { useState, useRef, useEffect } from 'react';
import { Search, User, ShoppingBag, Menu, X } from 'lucide-react';
import { AppRoute, CategoryId, Product } from '../types';
import { CATEGORIES, formatINR } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  cartCount: number;
  onOpenCartDrawer: () => void;
  searchQuery: string;
  products: Product[];
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  cartCount,
  onOpenCartDrawer,
  searchQuery,
  products,
}) => {
  const [query, setQuery] = useState(searchQuery);
  const [scopeCategory, setScopeCategory] = useState<CategoryId | 'All'>('All');
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmed = query.trim().toLowerCase();
  const instantMatches: Product[] = trimmed
    ? products.filter((p) => {
        const matchesCat = scopeCategory === 'All' || p.category === scopeCategory;
        const matchesText =
          p.name.toLowerCase().includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed) ||
          p.origin.toLowerCase().includes(trimmed) ||
          p.shortDescription.toLowerCase().includes(trimmed);
        return matchesCat && matchesText;
      }).slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    onNavigate({
      page: 'shop',
      category: scopeCategory,
      search: query.trim(),
    });
  };

  const isNavActive = (target: 'home' | 'shop' | 'offers' | CategoryId): boolean => {
    if (target === 'home') return currentRoute.page === 'home';
    if (target === 'offers') {
      return currentRoute.page === 'shop' && Boolean(currentRoute.offersOnly);
    }
    if (target === 'shop') {
      return (
        currentRoute.page === 'shop' &&
        (!currentRoute.category || currentRoute.category === 'All') &&
        !currentRoute.offersOnly
      );
    }
    return currentRoute.page === 'shop' && currentRoute.category === target;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#113124] text-[#FAF7F0] shadow-md">
      {/* Slim Top Announcement Strip (<= 36px) */}
      <div className="bg-[#0B2219] border-b border-[#C49A3D]/25 text-xs text-[#E5C982]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-8 flex items-center justify-between">
          <p className="truncate">
            Discover the Treasures of Kashmir · Complimentary express shipping on orders above ₹2,500
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', offersOnly: true })}
            className="hidden sm:inline-block text-[#FAF7F0] hover:text-[#E5C982] transition-colors whitespace-nowrap shrink-0 underline underline-offset-4 cursor-pointer"
          >
            Seasonal Code: KASHMIR10
          </button>
        </div>
      </div>

      {/* Main Full-Width Header: Logo Left | Large Search Center | Account & Cart Right */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 lg:gap-8">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 -ml-2 rounded-md text-[#FAF7F0] hover:bg-[#184231] focus-visible:outline-2 focus-visible:outline-[#C49A3D] cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="font-display text-2xl sm:text-[28px] font-bold tracking-[0.06em] text-[#FAF7F0] hover:text-[#E5C982] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C49A3D] rounded"
          >
            KASHURKART
          </button>
        </div>

        {/* Center: Large Search Bar */}
        <div ref={searchContainerRef} className="relative flex-1 max-w-2xl hidden md:block">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-stretch w-full rounded-lg overflow-hidden bg-[#FAF7F0] text-[#17201B] ring-1 ring-[#C49A3D]/40 focus-within:ring-2 focus-within:ring-[#C49A3D] transition-shadow"
          >
            <label htmlFor="header-category-scope" className="sr-only">
              Search category
            </label>
            <select
              id="header-category-scope"
              value={scopeCategory}
              onChange={(e) => setScopeCategory(e.target.value as CategoryId | 'All')}
              className="bg-[#F2ECE0] text-[#17201B] text-xs font-medium px-3.5 py-2.5 border-r border-[#E5DCC9] focus:outline-none cursor-pointer max-w-[155px] truncate"
            >
              <option value="All">All Treasures</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </select>

            <label htmlFor="header-search-input" className="sr-only">
              Search KashurKart products
            </label>
            <input
              id="header-search-input"
              type="text"
              value={query}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(true);
              }}
              placeholder="Search Pampore saffron, Ambri apples, Kagzi walnuts, Pashmina..."
              className="flex-1 px-4 py-2.5 text-sm bg-transparent text-[#17201B] placeholder:text-[#4c5750]/70 focus:outline-none"
            />

            <button
              type="submit"
              aria-label="Search products"
              className="px-5 bg-[#C49A3D] hover:bg-[#b28931] text-[#0B2219] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span className="hidden lg:inline">Search</span>
            </button>
          </form>

          {/* Instant Search Suggestions Dropdown */}
          {showDropdown && trimmed.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#FFFDF8] text-[#17201B] rounded-lg shadow-xl border border-[#E5DCC9] overflow-hidden z-50">
              {instantMatches.length > 0 ? (
                <div>
                  <div className="px-4 py-2 bg-[#F2ECE0] text-xs font-medium text-[#4c5750] flex items-center justify-between">
                    <span>Matching products</span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDropdown(false);
                        onNavigate({
                          page: 'shop',
                          category: scopeCategory,
                          search: query.trim(),
                        });
                      }}
                      className="text-[#113124] font-semibold hover:underline cursor-pointer"
                    >
                      View all results
                    </button>
                  </div>
                  <ul className="divide-y divide-[#E5DCC9]/60">
                    {instantMatches.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setShowDropdown(false);
                            onNavigate({ page: 'product', productId: item.id });
                          }}
                          className="w-full px-4 py-2.5 flex items-center gap-3.5 hover:bg-[#FAF7F0] text-left transition-colors cursor-pointer"
                        >
                          <div className="w-12 h-9 rounded overflow-hidden bg-[#F2ECE0] shrink-0">
                            <ResilientImage
                              src={item.image}
                              alt={item.name}
                              className={`w-full h-full object-cover ${item.imageFocusClass || ''}`}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#17201B] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-[#4c5750] truncate">
                              {item.category} · {item.origin}
                            </p>
                          </div>
                          <span className="text-sm font-semibold text-[#113124] tabular-nums shrink-0">
                            {formatINR(item.price)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="p-4 text-sm text-[#4c5750] flex items-center justify-between">
                  <span>No matches found for &ldquo;{query.trim()}&rdquo;</span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setShowDropdown(false);
                      onNavigate({ page: 'shop', category: 'All', search: '' });
                    }}
                    className="text-[#113124] font-semibold hover:underline cursor-pointer"
                  >
                    Browse all items
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Account & Shopping Cart Controls */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'account' })}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C49A3D] ${
              currentRoute.page === 'account'
                ? 'bg-[#184231] text-[#E5C982]'
                : 'text-[#FAF7F0] hover:bg-[#184231]'
            }`}
          >
            <User className="w-4 h-4 text-[#E5C982]" />
            <span className="hidden sm:inline">Account</span>
          </button>

          <button
            type="button"
            onClick={onOpenCartDrawer}
            aria-label={`Shopping cart with ${cartCount} items`}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#184231] hover:bg-[#215741] border border-[#C49A3D]/40 text-sm font-semibold text-[#FAF7F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C49A3D]"
          >
            <ShoppingBag className="w-4 h-4 text-[#E5C982]" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded bg-[#C49A3D] text-[#0B2219] text-xs font-bold tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Responsive Search Bar for Small Viewports */}
      <div className="md:hidden px-4 pb-3">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-stretch w-full rounded-lg overflow-hidden bg-[#FAF7F0] text-[#17201B]"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Kashmiri treasures..."
            className="flex-1 px-3.5 py-2 text-sm bg-transparent text-[#17201B] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search"
            className="px-4 bg-[#C49A3D] text-[#0B2219] font-semibold flex items-center justify-center cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Horizontal Website Navigation Menu (Desktop Primary) */}
      <nav
        aria-label="Main website navigation"
        className="hidden lg:block bg-[#173D2D] border-t border-white/10"
      >
        <div className="max-w-[1440px] mx-auto px-8 h-11 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6 xl:gap-7 overflow-x-auto">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className={`text-[13px] font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                isNavActive('home')
                  ? 'border-[#C49A3D] text-[#E5C982]'
                  : 'border-transparent text-[#FAF7F0]/90 hover:text-[#E5C982] hover:border-[#C49A3D]/60'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'All', search: '' })}
              className={`text-[13px] font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                isNavActive('shop')
                  ? 'border-[#C49A3D] text-[#E5C982]'
                  : 'border-transparent text-[#FAF7F0]/90 hover:text-[#E5C982] hover:border-[#C49A3D]/60'
              }`}
            >
              Shop All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: cat.id, search: '' })}
                className={`text-[13px] font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isNavActive(cat.id)
                    ? 'border-[#C49A3D] text-[#E5C982]'
                    : 'border-transparent text-[#FAF7F0]/90 hover:text-[#E5C982] hover:border-[#C49A3D]/60'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', offersOnly: true })}
            className={`text-[13px] font-semibold whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              isNavActive('offers')
                ? 'border-[#C49A3D] text-[#E5C982]'
                : 'border-transparent text-[#E5C982] hover:text-[#FAF7F0]'
            }`}
          >
            Special Offers
          </button>
        </div>
      </nav>

      {/* Collapsible Dropdown Menu for Tablet/Mobile Only (No bottom nav bar) */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#173D2D] border-t border-white/10 px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate({ page: 'home' });
            }}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#FAF7F0] hover:bg-[#113124] rounded cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate({ page: 'shop', category: 'All', search: '' });
            }}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#FAF7F0] hover:bg-[#113124] rounded cursor-pointer"
          >
            Shop All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate({ page: 'shop', category: cat.id, search: '' });
              }}
              className="block w-full text-left px-3 py-2 text-sm font-medium text-[#FAF7F0] hover:bg-[#113124] rounded cursor-pointer"
            >
              {cat.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate({ page: 'shop', offersOnly: true });
            }}
            className="block w-full text-left px-3 py-2 text-sm font-semibold text-[#E5C982] hover:bg-[#113124] rounded cursor-pointer"
          >
            Special Offers
          </button>
        </div>
      )}
    </header>
  );
};
