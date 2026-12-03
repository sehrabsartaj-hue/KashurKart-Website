import { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AppRoute, CartItem, OrderRecord, Product, StoreSettings } from './types';
import { PRODUCTS } from './data/products';
import { auth } from './lib/firebase';
import {
  subscribeCatalogSeeded,
  subscribeCustomerOrders,
  subscribePublishedProducts,
  subscribeStoreSettings,
  submitOrderToFirestore,
} from './lib/storeService';
import { DEFAULT_STORE_SETTINGS } from './lib/whatsapp';
import { parseRouteFromLocation, routeToHash } from './lib/router';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { ShopPage } from './components/ShopPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CartDrawer } from './components/CartDrawer';
import { CartCheckoutPage } from './components/CartCheckoutPage';
import { OrderConfirmationPage } from './components/OrderConfirmationPage';
import { AccountPage } from './components/AccountPage';
import { AdminPanelPage } from './components/AdminPanelPage';
import { Footer } from './components/Footer';

const STORAGE_KEYS = {
  cart: 'kashurkart_cart_v1',
  orders: 'kashurkart_orders_v2',
  wishlist: 'kashurkart_wishlist_v1',
  profile: 'kashurkart_profile_v1',
};

const DEFAULT_PROFILE = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getInitialRoute(): AppRoute {
  if (typeof window !== 'undefined') {
    return parseRouteFromLocation(window.location.pathname, window.location.hash);
  }
  return { page: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [catalogSeeded, setCatalogSeeded] = useState<boolean>(false);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(
    DEFAULT_STORE_SETTINGS
  );

  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));
  const [sessionOrders, setSessionOrders] = useState<OrderRecord[]>(() =>
    readStorage(STORAGE_KEYS.orders, [])
  );
  const [remoteOrders, setRemoteOrders] = useState<OrderRecord[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.wishlist, [])
  );
  const [profile, setProfile] = useState(() =>
    readStorage(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let active = true;
    const unsubCatalogState = subscribeCatalogSeeded((seeded) => {
      if (active) setCatalogSeeded(seeded);
    });

    const unsubProducts = subscribePublishedProducts(
      (list) => {
        if (!active) return;
        setFirestoreProducts(list);
        if (list.length > 0) setCatalogSeeded(true);
      },
      () => {}
    );

    const unsubSettings = subscribeStoreSettings(
      (nextSettings) => {
        if (active) setStoreSettings(nextSettings);
      },
      () => {}
    );

    return () => {
      active = false;
      unsubCatalogState();
      unsubProducts();
      unsubSettings();
    };
  }, []);

  useEffect(() => {
    const syncRouteFromBrowser = () => {
      setRoute(parseRouteFromLocation(window.location.pathname, window.location.hash));
    };
    window.addEventListener('hashchange', syncRouteFromBrowser);
    window.addEventListener('popstate', syncRouteFromBrowser);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromBrowser);
      window.removeEventListener('popstate', syncRouteFromBrowser);
    };
  }, []);

  useEffect(() => {
    if (!authReady || !firebaseUser) {
      setRemoteOrders([]);
      return;
    }
    const unsub = subscribeCustomerOrders(
      firebaseUser.uid,
      (list) => setRemoteOrders(list),
      () => {}
    );
    return () => unsub();
  }, [authReady, firebaseUser]);

  const liveProducts: Product[] =
    catalogSeeded || firestoreProducts.length > 0 ? firestoreProducts : PRODUCTS;

  // Keep cart item prices, names, and images synced when store owner updates products
  useEffect(() => {
    if (firestoreProducts.length === 0) return;
    setCart((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        const liveProd = firestoreProducts.find((p) => p.id === item.productId);
        if (!liveProd) return item;
        const liveVariant =
          liveProd.variants.find((v) => v.id === item.variantId) || liveProd.variants[0];
        if (!liveVariant) return item;
        if (
          item.unitPrice !== liveVariant.price ||
          item.name !== liveProd.name ||
          item.image !== liveProd.image ||
          item.variantLabel !== liveVariant.label
        ) {
          changed = true;
          return {
            ...item,
            name: liveProd.name,
            image: liveProd.image,
            imageFocusClass: liveProd.imageFocusClass,
            variantLabel: liveVariant.label,
            unitPrice: liveVariant.price,
          };
        }
        return item;
      });
      return changed ? next : prev;
    });
  }, [firestoreProducts]);

  // Merge customer's remote Firestore orders with local session orders (deduped by orderNumber)
  const mergedOrders: OrderRecord[] = (() => {
    const map = new Map<string, OrderRecord>();
    for (const o of sessionOrders) map.set(o.orderNumber, o);
    for (const o of remoteOrders) map.set(o.orderNumber, o);
    return Array.from(map.values()).sort(
      (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
    );
  })();

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(sessionOrders));
    } catch {
      // Ignore storage errors
    }
  }, [sessionOrders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    let title = 'KASHURKART — Discover the Treasures of Kashmir';
    if (route.page === 'shop') {
      title = route.offersOnly
        ? 'Special Offers | KASHURKART'
        : `${route.category && route.category !== 'All' ? route.category : 'Shop All'} | KASHURKART`;
    } else if (route.page === 'product') {
      const prod = liveProducts.find((p) => p.id === route.productId);
      if (prod) title = `${prod.name} | KASHURKART`;
    } else if (route.page === 'cart') {
      title = 'Shopping Cart | KASHURKART';
    } else if (route.page === 'checkout') {
      title = 'Checkout | KASHURKART';
    } else if (route.page === 'confirmation') {
      title = `Order #${route.orderNumber} Confirmed | KASHURKART`;
    } else if (route.page === 'account') {
      title = 'My Account & Orders | KASHURKART';
    } else if (route.page === 'admin') {
      title = 'Owner Admin Panel | KASHURKART';
    }
    document.title = title;
  }, [route, liveProducts]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const targetHash = routeToHash(nextRoute);
    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAddToCart = useCallback(
    (product: Product, variantId: string, quantity: number) => {
      if (!product.inStock || product.stock <= 0) return;
      const variant =
        product.variants.find((v) => v.id === variantId) || product.variants[0];
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variantId === variant.id
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            variantId: variant.id,
            variantLabel: variant.label,
            name: product.name,
            category: product.category,
            image: product.image,
            imageFocusClass: product.imageFocusClass,
            unitPrice: variant.price,
            quantity,
          },
        ];
      });
    },
    []
  );

  const handleUpdateQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter(
            (item) => !(item.productId === productId && item.variantId === variantId)
          )
        );
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity }
            : item
        )
      );
    },
    []
  );

  const handleRemoveItem = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      )
    );
  }, []);

  const handleToggleWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const handlePlaceOrder = useCallback(
    async (order: OrderRecord) => {
      await submitOrderToFirestore(order);
      const orderWithTime: OrderRecord = { ...order, createdAtMs: Date.now() };
      setSessionOrders((prev) => [orderWithTime, ...prev]);
      setProfile(order.customer);
      setCart([]);
      navigate({ page: 'confirmation', orderNumber: order.orderNumber });
    },
    [navigate]
  );

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const currentSearch = route.page === 'shop' ? route.search || '' : '';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#17201B]">
      <Header
        currentRoute={route}
        onNavigate={navigate}
        cartCount={totalCartItems}
        onOpenCartDrawer={() => setCartDrawerOpen(true)}
        searchQuery={currentSearch}
        products={liveProducts}
      />

      <main className="flex-1">
        {route.page === 'home' && (
          <HomePage
            products={liveProducts}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {route.page === 'shop' && (
          <ShopPage
            products={liveProducts}
            initialCategory={route.category || 'All'}
            searchQuery={route.search || ''}
            initialOffersOnly={Boolean(route.offersOnly)}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {route.page === 'product' && (
          <ProductDetailPage
            products={liveProducts}
            productId={route.productId}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            storeSettings={storeSettings}
          />
        )}

        {(route.page === 'cart' || route.page === 'checkout') && (
          <CartCheckoutPage
            mode={route.page}
            items={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={navigate}
            defaultProfile={profile}
            storeSettings={storeSettings}
          />
        )}

        {route.page === 'confirmation' && (
          <OrderConfirmationPage
            order={
              mergedOrders.find((o) => o.orderNumber === route.orderNumber) ||
              mergedOrders[0]
            }
            onNavigate={navigate}
          />
        )}

        {route.page === 'account' && (
          <AccountPage
            products={liveProducts}
            orders={mergedOrders}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onNavigate={navigate}
            profile={profile}
            onSaveProfile={setProfile}
          />
        )}

        {route.page === 'admin' && (
          <AdminPanelPage
            user={firebaseUser}
            authReady={authReady}
            storeSettings={storeSettings}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onNavigate={navigate}
        storeSettings={storeSettings}
      />
    </div>
  );
}
