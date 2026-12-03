import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseRouteFromLocation, routeToHash } from './router.ts';

describe('KashurKart Public URL & Hash Routing', () => {
  it('parses home, cart, checkout, account, and admin URLs accurately', () => {
    assert.deepEqual(parseRouteFromLocation('/', ''), { page: 'home' });
    assert.deepEqual(parseRouteFromLocation('/', '#/cart'), { page: 'cart' });
    assert.deepEqual(parseRouteFromLocation('/', '#/checkout'), { page: 'checkout' });
    assert.deepEqual(parseRouteFromLocation('/', '#/account'), { page: 'account' });
    assert.deepEqual(parseRouteFromLocation('/admin', ''), { page: 'admin' });
    assert.deepEqual(parseRouteFromLocation('/', '#admin'), { page: 'admin' });
    assert.deepEqual(parseRouteFromLocation('/', '#/admin'), { page: 'admin' });
  });

  it('serializes and parses product and shop category/search/offer routes round-trip', () => {
    const productRoute = { page: 'product' as const, productId: 'kk-saffron-mongra' };
    assert.equal(routeToHash(productRoute), '#/product/kk-saffron-mongra');
    assert.deepEqual(
      parseRouteFromLocation('/', routeToHash(productRoute)),
      productRoute
    );

    const shopRoute = {
      page: 'shop' as const,
      category: 'Saffron and Spices' as const,
      search: 'mongra',
      offersOnly: true,
    };
    const hash = routeToHash(shopRoute);
    assert.deepEqual(parseRouteFromLocation('/', hash), shopRoute);
  });
});
