import React from 'react';
import { Lock } from 'lucide-react';
import { AppRoute } from '../types';
import { CATEGORIES } from '../data/products';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#0B2219] text-[#FAF7F0] border-t border-[#C49A3D]/30">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-12 lg:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div>
          <p className="font-display text-2xl font-bold tracking-[0.06em] text-[#FAF7F0]">
            KASHURKART
          </p>
          <p className="mt-1.5 text-sm font-medium text-[#E5C982]">
            KashmirKart · Discover the Treasures of Kashmir.
          </p>
          <p className="mt-4 text-xs text-[#FAF7F0]/75 leading-relaxed max-w-xs">
            Direct-from-valley marketplace connecting connoisseurs with GI-tagged Pampore
            saffron growers, Shopian apple orchards, and Srinagar handloom guilds.
          </p>
        </div>

        {/* Departments */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E5C982] mb-4">
            Departments
          </h3>
          <ul className="space-y-2.5 text-sm text-[#FAF7F0]/85">
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'shop', category: cat.id, search: '' })
                  }
                  className="hover:text-[#E5C982] transition-colors cursor-pointer text-left"
                >
                  {cat.title}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Storefront Links */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E5C982] mb-4">
            Shopping &amp; Account
          </h3>
          <ul className="space-y-2.5 text-sm text-[#FAF7F0]/85">
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'home' })}
                className="hover:text-[#E5C982] transition-colors cursor-pointer"
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'All', search: '' })}
                className="hover:text-[#E5C982] transition-colors cursor-pointer"
              >
                All Products
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', offersOnly: true })}
                className="hover:text-[#E5C982] transition-colors cursor-pointer"
              >
                Special Offers
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'cart' })}
                className="hover:text-[#E5C982] transition-colors cursor-pointer"
              >
                Shopping Cart
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'account' })}
                className="hover:text-[#E5C982] transition-colors cursor-pointer"
              >
                My Account &amp; Orders
              </button>
            </li>
            <li className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'admin' })}
                title="Store Owner Admin Login"
                className="inline-flex items-center gap-1.5 hover:text-[#E5C982] transition-colors cursor-pointer text-[#E5C982]/90 font-medium"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Admin Login</span>
              </button>
            </li>
          </ul>
        </div>

        {/* Valley Dispatch Info */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E5C982] mb-4">
            Valley Dispatch Desk
          </h3>
          <div className="space-y-2 text-xs text-[#FAF7F0]/80 leading-relaxed">
            <p>Kulgam, Jammu &amp; Kashmir</p>
            <p className="pt-2 text-[#FAF7F0]">kashurkart.in@gmail.com</p>
            <p>Mon–Sat, 9 AM – 7 PM IST</p>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAF7F0]/65">
          <p>© {new Date().getFullYear()} KASHURKART (KashmirKart). All rights reserved.</p>
          <p>Authentic Kashmiri Harvests · Heritage Crafts · Secure Nationwide Delivery</p>
        </div>
      </div>
    </footer>
  );
};
