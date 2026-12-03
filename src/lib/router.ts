import type { AppRoute, CategoryId } from '../types';

const VALID_CATEGORIES: CategoryId[] = [
  'Kashmiri Apples',
  'Dry Fruits',
  'Saffron and Spices',
  'Kashmiri Food',
  'Handicrafts',
  'Clothing',
];

export function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'shop': {
      const params = new URLSearchParams();
      if (route.category && route.category !== 'All') {
        params.set('category', route.category);
      }
      if (route.search?.trim()) {
        params.set('search', route.search.trim());
      }
      if (route.offersOnly) {
        params.set('offers', '1');
      }
      const qs = params.toString();
      return qs ? `#/shop?${qs}` : '#/shop';
    }
    case 'product':
      return `#/product/${encodeURIComponent(route.productId)}`;
    case 'cart':
      return '#/cart';
    case 'checkout':
      return '#/checkout';
    case 'confirmation':
      return `#/confirmation/${encodeURIComponent(route.orderNumber)}`;
    case 'account':
      return '#/account';
    case 'admin':
      return '#/admin';
  }
}

export function parseRouteFromLocation(pathname: string, hash: string): AppRoute {
  const cleanPath = (pathname || '').toLowerCase().replace(/\/+$/, '');
  const cleanHash = (hash || '').trim();

  if (
    cleanPath === '/admin' ||
    cleanHash.toLowerCase() === '#admin' ||
    cleanHash.toLowerCase() === '#/admin'
  ) {
    return { page: 'admin' };
  }

  const withoutHash = cleanHash.replace(/^#\/?/, '');
  if (!withoutHash) {
    return { page: 'home' };
  }

  const [rawSegmentPath, rawQuery = ''] = withoutHash.split('?');
  const segments = rawSegmentPath.split('/').filter(Boolean);
  const head = (segments[0] || '').toLowerCase();

  if (head === 'shop') {
    const params = new URLSearchParams(rawQuery);
    const catParam = params.get('category') || 'All';
    const category = VALID_CATEGORIES.includes(catParam as CategoryId)
      ? (catParam as CategoryId)
      : 'All';
    const search = params.get('search') || '';
    const offersOnly = params.get('offers') === '1';
    return { page: 'shop', category, search, offersOnly };
  }

  if (head === 'product' && segments[1]) {
    return { page: 'product', productId: decodeURIComponent(segments[1]) };
  }

  if (head === 'cart') {
    return { page: 'cart' };
  }

  if (head === 'checkout') {
    return { page: 'checkout' };
  }

  if (head === 'confirmation' && segments[1]) {
    return { page: 'confirmation', orderNumber: decodeURIComponent(segments[1]) };
  }

  if (head === 'account') {
    return { page: 'account' };
  }

  if (head === 'admin') {
    return { page: 'admin' };
  }

  return { page: 'home' };
}
