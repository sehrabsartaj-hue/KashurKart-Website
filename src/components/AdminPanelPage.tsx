import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  LogOut,
  Plus,
  Package,
  ShoppingBag,
  LayoutDashboard,
  Upload,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  Search,
  Check,
  AlertCircle,
  ArrowLeft,
  Star,
  MessageCircle,
  Settings,
} from 'lucide-react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  deleteProductAdmin,
  saveProductAdmin,
  saveStoreSettingsAdmin,
  seedDefaultProductsIfEmpty,
  subscribeAllOrdersAdmin,
  subscribeAllProductsAdmin,
  updateOrderStatusAdmin,
  updateProductFieldsAdmin,
  uploadProductImageToStorage,
  verifyAdminAccess,
} from '../lib/storeService';
import {
  buildWhatsAppLink,
  buildWhatsAppOrderMessage,
  normalizeWhatsAppPhone,
} from '../lib/whatsapp';
import {
  AppRoute,
  CategoryId,
  OrderRecord,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types';
import { CATEGORIES, formatINR } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface AdminPanelPageProps {
  user: User | null;
  authReady: boolean;
  storeSettings: StoreSettings;
  onNavigate: (route: AppRoute) => void;
}

type AdminTab = 'dashboard' | 'products' | 'editor' | 'orders' | 'settings';

interface UploadPreview {
  id: string;
  previewUrl: string;
  remoteUrl?: string;
  progress: number;
  uploading: boolean;
  error?: string;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({
  user,
  authReady,
  storeSettings,
  onNavigate,
}) => {
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [actionNotice, setActionNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Manage Products filters & inline confirm
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<CategoryId | 'All'>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingQuickId, setEditingQuickId] = useState<string | null>(null);
  const [quickPrice, setQuickPrice] = useState<string>('');
  const [quickStock, setQuickStock] = useState<string>('');

  // Orders filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'All'>('All');

  // Product Editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<CategoryId>('Saffron and Spices');
  const [formOrigin, setFormOrigin] = useState('Kashmir Valley');
  const [formVariantLabel, setFormVariantLabel] = useState('Standard Pack');
  const [formPrice, setFormPrice] = useState('');
  const [formDiscount, setFormDiscount] = useState('0');
  const [formStock, setFormStock] = useState('25');
  const [formShortDesc, setFormShortDesc] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formFeatured, setFormFeatured] = useState(true);
  const [formOfferLabel, setFormOfferLabel] = useState('');
  const [formSpecs, setFormSpecs] = useState<string[]>([
    'Authentic single-origin Kashmiri harvest',
  ]);
  const [newSpecInput, setNewSpecInput] = useState('');
  const [imagePreviews, setImagePreviews] = useState<UploadPreview[]>([]);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [editorNotice, setEditorNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // WhatsApp & Store Settings state
  const [settingsStoreName, setSettingsStoreName] = useState(storeSettings.storeName);
  const [settingsWhatsappPhone, setSettingsWhatsappPhone] = useState(
    storeSettings.whatsappPhone
  );
  const [settingsWhatsappEnabled, setSettingsWhatsappEnabled] = useState(
    storeSettings.whatsappEnabled
  );
  const [settingsDeliveryCharge, setSettingsDeliveryCharge] = useState(
    String(storeSettings.deliveryCharge)
  );
  const [settingsFreeThreshold, setSettingsFreeThreshold] = useState(
    String(storeSettings.freeDeliveryThreshold)
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setSettingsStoreName(storeSettings.storeName);
    setSettingsWhatsappPhone(storeSettings.whatsappPhone);
    setSettingsWhatsappEnabled(storeSettings.whatsappEnabled);
    setSettingsDeliveryCharge(String(storeSettings.deliveryCharge));
    setSettingsFreeThreshold(String(storeSettings.freeDeliveryThreshold));
  }, [storeSettings]);

  useEffect(() => {
    let active = true;
    async function check() {
      if (!authReady) return;
      if (!user) {
        if (active) {
          setIsOwner(false);
          setCheckingAccess(false);
        }
        return;
      }
      setCheckingAccess(true);
      const allowed = await verifyAdminAccess();
      if (!active) return;
      setIsOwner(allowed);
      setCheckingAccess(false);
      if (allowed) {
        setSeeding(true);
        seedDefaultProductsIfEmpty()
          .catch((err) => {
            if (active) {
              setActionNotice({
                type: 'error',
                text:
                  err instanceof Error
                    ? err.message
                    : 'Unable to sync initial catalog with Firestore.',
              });
            }
          })
          .finally(() => {
            if (active) setSeeding(false);
          });
      }
    }
    void check();
    return () => {
      active = false;
    };
  }, [user, authReady]);

  useEffect(() => {
    if (!isOwner) return;
    const unsubProducts = subscribeAllProductsAdmin(
      (list) => setProducts(list),
      (err) =>
        setActionNotice({
          type: 'error',
          text: err.message || 'Unable to load products from Firestore.',
        })
    );
    const unsubOrders = subscribeAllOrdersAdmin(
      (list) => setOrders(list),
      (err) =>
        setActionNotice({
          type: 'error',
          text: err.message || 'Unable to load customer orders from Firestore.',
        })
    );
    return () => {
      unsubProducts();
      unsubOrders();
    };
  }, [isOwner]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Google sign-in popup was closed before finishing. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Your browser blocked the Google sign-in popup. Allow popups for this site and try again.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Add "${window.location.hostname}" to Firebase Console -> Authentication -> Settings -> Authorized domains to sign in from this URL.`
        );
      } else {
        setAuthError(
          err instanceof Error ? err.message : 'Unable to complete Google sign-in.'
        );
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsOwner(false);
  };

  const resetEditor = (product?: Product) => {
    setEditorNotice(null);
    if (product) {
      setEditingProduct(product);
      setFormName(product.name);
      setFormCategory(product.category);
      setFormOrigin(product.origin);
      setFormVariantLabel(product.variants[0]?.label || 'Standard Pack');
      setFormPrice(String(product.price));
      setFormDiscount(String(product.discountPercent || 0));
      setFormStock(String(product.stock));
      setFormShortDesc(product.shortDescription);
      setFormDescription(product.description);
      setFormFeatured(Boolean(product.featured));
      setFormOfferLabel(product.specialOfferLabel || '');
      setFormSpecs(
        product.specifications && product.specifications.length > 0
          ? product.specifications
          : product.highlights
      );
      const imgs =
        product.images && product.images.length > 0 ? product.images : [product.image];
      setImagePreviews(
        imgs.map((url, idx) => ({
          id: `existing-${idx}-${Date.now()}`,
          previewUrl: url,
          remoteUrl: url,
          progress: 100,
          uploading: false,
        }))
      );
    } else {
      setEditingProduct(null);
      setFormName('');
      setFormCategory('Saffron and Spices');
      setFormOrigin('Kashmir Valley');
      setFormVariantLabel('Standard Pack');
      setFormPrice('');
      setFormDiscount('0');
      setFormStock('25');
      setFormShortDesc('');
      setFormDescription('');
      setFormFeatured(true);
      setFormOfferLabel('');
      setFormSpecs(['100% authentic Kashmiri origin']);
      setImagePreviews([]);
    }
    setActiveTab('editor');
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setEditorNotice(null);

    const remainingSlots = Math.max(0, 8 - imagePreviews.length);
    const chosenFiles = Array.from(files).slice(0, remainingSlots);
    const draftProductId = editingProduct?.id || `kk-draft-${Date.now()}`;

    for (const file of chosenFiles) {
      const previewId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const localPreviewUrl = URL.createObjectURL(file);

      setImagePreviews((prev) => [
        ...prev,
        {
          id: previewId,
          previewUrl: localPreviewUrl,
          progress: 5,
          uploading: true,
        },
      ]);

      try {
        const downloadUrl = await uploadProductImageToStorage(
          draftProductId,
          file,
          (percent) => {
            setImagePreviews((prev) =>
              prev.map((item) =>
                item.id === previewId ? { ...item, progress: percent } : item
              )
            );
          }
        );

        setImagePreviews((prev) =>
          prev.map((item) =>
            item.id === previewId
              ? {
                  ...item,
                  remoteUrl: downloadUrl,
                  previewUrl: downloadUrl,
                  progress: 100,
                  uploading: false,
                }
              : item
          )
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Upload failed. Ensure Firebase Storage is enabled in Firebase Console.';
        setImagePreviews((prev) =>
          prev.map((item) =>
            item.id === previewId
              ? {
                  ...item,
                  uploading: false,
                  error: message,
                }
              : item
          )
        );
      }
    }
  };

  const handleAddSpec = () => {
    const trimmed = newSpecInput.trim();
    if (!trimmed || formSpecs.length >= 12) return;
    setFormSpecs((prev) => [...prev, trimmed]);
    setNewSpecInput('');
  };

  const handleAddManualUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed || imagePreviews.length >= 8) return;
    if (!trimmed.startsWith('https://') && !trimmed.startsWith('/src/assets/')) {
      setEditorNotice({
        type: 'error',
        text: 'Image URLs must start with https:// or be uploaded from your laptop.',
      });
      return;
    }
    setImagePreviews((prev) => [
      ...prev,
      {
        id: `manual-${Date.now()}`,
        previewUrl: trimmed,
        remoteUrl: trimmed,
        progress: 100,
        uploading: false,
      },
    ]);
    setManualImageUrl('');
    setEditorNotice(null);
  };

  const handleSaveProduct = async (publishNow: boolean) => {
    setEditorNotice(null);
    if (!formName.trim()) {
      setEditorNotice({ type: 'error', text: 'Please enter a product name.' });
      return;
    }
    const numericPrice = Number(formPrice);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setEditorNotice({ type: 'error', text: 'Please enter a valid price in INR (₹).' });
      return;
    }
    if (!formDescription.trim()) {
      setEditorNotice({ type: 'error', text: 'Please enter a product description.' });
      return;
    }
    if (imagePreviews.some((img) => img.uploading)) {
      setEditorNotice({
        type: 'error',
        text: 'Please wait for your photo upload(s) to finish.',
      });
      return;
    }

    const uploadedUrls = imagePreviews
      .map((img) => img.remoteUrl)
      .filter((u): u is string => Boolean(u));

    if (uploadedUrls.length === 0) {
      setEditorNotice({
        type: 'error',
        text: 'Please upload at least one product photo before saving.',
      });
      return;
    }

    setSavingProduct(true);
    try {
      await saveProductAdmin(
        {
          name: formName,
          category: formCategory,
          origin: formOrigin,
          variantLabel: formVariantLabel,
          shortDescription: formShortDesc,
          description: formDescription,
          images: uploadedUrls,
          price: numericPrice,
          discountPercent: Number(formDiscount) || 0,
          stock: Number(formStock) || 0,
          published: publishNow,
          featured: formFeatured,
          specialOfferLabel: formOfferLabel,
          specifications: formSpecs,
        },
        editingProduct || undefined
      );

      setEditorNotice({
        type: 'success',
        text: publishNow
          ? 'Product published and live across the KashurKart storefront.'
          : 'Product saved as unpublished draft.',
      });
      setTimeout(() => {
        setActiveTab('products');
      }, 900);
    } catch (err) {
      setEditorNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save product.',
      });
    } finally {
      setSavingProduct(false);
    }
  };

  // Security Gate: Loading
  if (!authReady || checkingAccess) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-10">
          <p className="font-display text-2xl font-semibold text-[#113124]">
            Verifying Owner Session...
          </p>
          <p className="mt-2 text-sm text-[#4c5750]">
            Checking secure authentication with KashurKart Storefront.
          </p>
        </div>
      </div>
    );
  }

  // Security Gate: Not Signed In
  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-6 py-16 lg:py-24">
        <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-8 sm:p-10 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-[#113124] text-[#E5C982] flex items-center justify-center mx-auto mb-5">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9E7A28]">
            KASHURKART Owner Portal
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#113124]">
            Store Owner Admin Login
          </h1>
          <p className="mt-3 text-sm text-[#4c5750] leading-relaxed">
            Private owner access. Sign in with your authorized store owner Google account to add
            products, upload photos, update stock, manage customer orders, and configure WhatsApp
            settings.
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="mt-6 w-full py-3 px-5 rounded-lg bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] text-sm font-semibold transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4c5750] hover:text-[#113124] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Storefront</span>
          </button>
        </div>
      </div>
    );
  }

  // Security Gate: Signed in as regular customer (Not Owner)
  if (!isOwner) {
    return (
      <div className="max-w-lg mx-auto px-6 py-16 lg:py-24">
        <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-8 sm:p-10 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mx-auto mb-5">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#113124]">
            Owner Authorization Required
          </h1>
          <p className="mt-3 text-sm text-[#4c5750] leading-relaxed">
            Signed in as <strong>{user.email}</strong>. This account does not have store
            owner permissions. Customer accounts cannot access the Admin Panel.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="px-5 py-2.5 rounded-lg bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] text-sm font-semibold cursor-pointer"
            >
              Return to Storefront
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-5 py-2.5 rounded-lg border border-[#E5DCC9] hover:border-[#113124] text-[#17201B] text-sm font-semibold cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard Metrics
  const totalProducts = products.length;
  const publishedProductsCount = products.filter((p) => p.published).length;
  const totalStockUnits = products.reduce((sum, p) => sum + (p.stock || 0), 0);
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Packed'
  ).length;
  const lowStockProducts = products.filter((p) => p.stock <= 10);

  const filteredProducts = products.filter((p) => {
    const matchesCat =
      productCategoryFilter === 'All' || p.category === productCategoryFilter;
    const q = productSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.origin.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      orderStatusFilter === 'All' || o.status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customer.fullName.toLowerCase().includes(q) ||
      o.customer.phone.toLowerCase().includes(q) ||
      o.customer.city.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-8 lg:py-10">
      {/* Top Admin Header Bar */}
      <div className="bg-[#113124] text-[#FAF7F0] rounded-xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 border border-[#C49A3D]/30">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C982]">
            Store Owner Command Center
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">
            KashurKart Admin Panel
          </h1>
          <p className="mt-1 text-xs text-[#FAF7F0]/80">
            Signed in as {user.email}
            {seeding ? ' · Syncing catalog...' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => resetEditor()}
            className="px-4 py-2.5 rounded-lg bg-[#C49A3D] hover:bg-[#d3aa4c] text-[#0B2219] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="px-4 py-2.5 rounded-lg border border-[#E5C982]/40 hover:border-[#E5C982] text-xs font-semibold text-[#FAF7F0] cursor-pointer whitespace-nowrap"
          >
            View Live Storefront
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="px-3.5 py-2.5 rounded-lg bg-[#0B2219] hover:bg-[#184231] text-xs font-medium text-[#FAF7F0]/90 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5 text-[#E5C982]" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#E5DCC9] pb-4">
        {[
          { id: 'dashboard', label: 'Store Dashboard', icon: LayoutDashboard },
          { id: 'products', label: `Manage Products (${products.length})`, icon: Package },
          {
            id: 'editor',
            label: editingProduct ? 'Edit Product' : 'Add New Product',
            icon: Plus,
          },
          { id: 'orders', label: `Customer Orders (${orders.length})`, icon: ShoppingBag },
          { id: 'settings', label: 'WhatsApp Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActionNotice(null);
                if (tab.id === 'editor' && activeTab !== 'editor') {
                  resetEditor();
                } else {
                  setActiveTab(tab.id as AdminTab);
                }
              }}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#113124] text-[#FAF7F0]'
                  : 'bg-[#FFFDF8] border border-[#E5DCC9] text-[#17201B] hover:border-[#C49A3D]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#E5C982]' : 'text-[#9E7A28]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {actionNotice && (
        <div
          className={`mt-5 p-3.5 rounded-lg text-xs font-medium flex items-center justify-between gap-3 ${
            actionNotice.type === 'success'
              ? 'bg-[#113124]/10 text-[#113124] border border-[#113124]/25'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionNotice.type === 'success' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{actionNotice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-xs underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: STORE DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="mt-8 space-y-8">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4c5750]">
                Total Products
              </p>
              <p className="mt-2 font-display text-4xl font-bold text-[#113124] tabular-nums">
                {totalProducts}
              </p>
              <p className="mt-1 text-xs text-[#215741]">
                {publishedProductsCount} published · {totalProducts - publishedProductsCount}{' '}
                drafts
              </p>
            </div>

            <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4c5750]">
                Available Stock
              </p>
              <p className="mt-2 font-display text-4xl font-bold text-[#113124] tabular-nums">
                {totalStockUnits}
              </p>
              <p className="mt-1 text-xs text-[#4c5750]">
                {lowStockProducts.length} low-stock items (≤ 10)
              </p>
            </div>

            <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4c5750]">
                Total Orders
              </p>
              <p className="mt-2 font-display text-4xl font-bold text-[#113124] tabular-nums">
                {totalOrdersCount}
              </p>
              <p className="mt-1 text-xs text-[#4c5750]">
                Live checkout submissions
              </p>
            </div>

            <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4c5750]">
                Pending Orders
              </p>
              <p className="mt-2 font-display text-4xl font-bold text-[#9E7A28] tabular-nums">
                {pendingOrdersCount}
              </p>
              <p className="mt-1 text-xs text-[#4c5750]">
                Awaiting packing or shipment
              </p>
            </div>
          </div>

          {/* Recent Orders & Low Stock Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-2xl font-semibold text-[#113124]">
                  Recent Customer Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#9E7A28] hover:text-[#113124] cursor-pointer"
                >
                  Manage all orders →
                </button>
              </div>

              {orders.length === 0 ? (
                <p className="text-sm text-[#4c5750] py-8 text-center">
                  No customer orders received yet. When shoppers submit checkout, orders
                  appear here immediately.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E5DCC9] text-xs uppercase text-[#4c5750]">
                      <tr>
                        <th className="py-2.5 pr-4">Order</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Items</th>
                        <th className="py-2.5 pr-4">Total</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DCC9]/70">
                      {orders.slice(0, 6).map((ord) => (
                        <tr key={ord.orderNumber}>
                          <td className="py-3 pr-4 font-semibold text-[#113124] tabular-nums">
                            #{ord.orderNumber}
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-medium text-[#17201B]">{ord.customer.fullName}</p>
                            <p className="text-xs text-[#4c5750]">{ord.customer.city}</p>
                          </td>
                          <td className="py-3 pr-4 text-xs text-[#4c5750]">
                            {ord.items.reduce((acc, i) => acc + i.quantity, 0)} items
                          </td>
                          <td className="py-3 pr-4 font-semibold text-[#113124] tabular-nums">
                            {formatINR(ord.total)}
                          </td>
                          <td className="py-3">
                            <select
                              value={ord.status}
                              onChange={async (e) => {
                                const nextStatus = e.target.value as OrderStatus;
                                try {
                                  await updateOrderStatusAdmin(ord.orderNumber, nextStatus);
                                  setActionNotice({
                                    type: 'success',
                                    text: `Order #${ord.orderNumber} updated to ${nextStatus}.`,
                                  });
                                } catch (err) {
                                  setActionNotice({
                                    type: 'error',
                                    text:
                                      err instanceof Error
                                        ? err.message
                                        : 'Failed to update order status.',
                                  });
                                }
                              }}
                              aria-label={`Order status for ${ord.orderNumber}`}
                              className="text-xs font-medium px-2.5 py-1.5 rounded border border-[#E5DCC9] bg-[#FAF7F0] text-[#113124] cursor-pointer"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6">
              <h2 className="font-display text-2xl font-semibold text-[#113124] mb-4">
                Low Stock Watch
              </h2>
              {lowStockProducts.length === 0 ? (
                <p className="text-sm text-[#4c5750]">
                  All products have healthy inventory above 10 units.
                </p>
              ) : (
                <ul className="divide-y divide-[#E5DCC9]/70">
                  {lowStockProducts.slice(0, 6).map((item) => (
                    <li
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#17201B] truncate">{item.name}</p>
                        <p className="text-xs text-[#4c5750]">{item.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => resetEditor(item)}
                        className="text-xs font-semibold text-[#9E7A28] hover:underline shrink-0 tabular-nums cursor-pointer"
                      >
                        {item.stock} left · Edit
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE PRODUCTS */}
      {activeTab === 'products' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-1 max-w-xl items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#4c5750] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products by name, category, or origin..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FFFDF8] text-sm focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                />
              </div>

              <select
                value={productCategoryFilter}
                onChange={(e) =>
                  setProductCategoryFilter(e.target.value as CategoryId | 'All')
                }
                aria-label="Filter products by category"
                className="px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FFFDF8] text-sm cursor-pointer"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => resetEditor()}
              className="px-5 py-2.5 rounded-lg bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-[#E5C982]" />
              <span>Add Product</span>
            </button>
          </div>

          <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F2ECE0] border-b border-[#E5DCC9] text-xs uppercase text-[#4c5750]">
                  <tr>
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Price (₹)</th>
                    <th className="py-3.5 px-4">Stock</th>
                    <th className="py-3.5 px-4">Visibility</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DCC9]/80">
                  {filteredProducts.map((product) => {
                    const isQuickEditing = editingQuickId === product.id;
                    return (
                      <tr key={product.id} className="hover:bg-[#FAF7F0]/60">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-11 rounded-lg overflow-hidden bg-[#F2ECE0] shrink-0">
                              <ResilientImage
                                src={product.image}
                                alt={product.name}
                                className={`w-full h-full object-cover ${
                                  product.imageFocusClass || ''
                                }`}
                              />
                            </div>
                            <div className="min-w-0 max-w-xs">
                              <p className="font-semibold text-[#113124] truncate">
                                {product.name}
                              </p>
                              <p className="text-xs text-[#4c5750] truncate">
                                {product.origin}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-[#4c5750]">
                          {product.category}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">
                          {isQuickEditing ? (
                            <input
                              type="number"
                              min={0}
                              value={quickPrice}
                              onChange={(e) => setQuickPrice(e.target.value)}
                              className="w-24 px-2 py-1 rounded border border-[#C49A3D] bg-white text-sm"
                            />
                          ) : (
                            <div>
                              <span className="font-semibold text-[#113124]">
                                {formatINR(product.price)}
                              </span>
                              {product.discountPercent ? (
                                <p className="text-[11px] text-[#9E7A28]">
                                  {product.discountPercent}% off
                                </p>
                              ) : null}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">
                          {isQuickEditing ? (
                            <input
                              type="number"
                              min={0}
                              value={quickStock}
                              onChange={(e) => setQuickStock(e.target.value)}
                              className="w-20 px-2 py-1 rounded border border-[#C49A3D] bg-white text-sm"
                            />
                          ) : (
                            <span
                              className={`text-xs font-semibold ${
                                product.stock > 0 ? 'text-[#215741]' : 'text-red-700'
                              }`}
                            >
                              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const nextPublished = !product.published;
                                await updateProductFieldsAdmin(product.id, {
                                  published: nextPublished,
                                });
                                setActionNotice({
                                  type: 'success',
                                  text: nextPublished
                                    ? `"${product.name}" is now published on the storefront.`
                                    : `"${product.name}" has been unpublished.`,
                                });
                              } catch (err) {
                                setActionNotice({
                                  type: 'error',
                                  text:
                                    err instanceof Error
                                      ? err.message
                                      : 'Unable to update visibility.',
                                });
                              }
                            }}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              product.published
                                ? 'bg-[#113124] text-[#E5C982] hover:bg-[#184231]'
                                : 'bg-[#F2ECE0] text-[#4c5750] hover:text-[#113124]'
                            }`}
                          >
                            {product.published ? (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>Published</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>Unpublished</span>
                              </>
                            )}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            {isQuickEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const nextPrice = Math.max(
                                      0,
                                      Math.round(Number(quickPrice) || 0)
                                    );
                                    const nextStock = Math.max(
                                      0,
                                      Math.round(Number(quickStock) || 0)
                                    );
                                    const disc = product.discountPercent || 0;
                                    const nextCompareAt =
                                      disc > 0
                                        ? Math.round(nextPrice / (1 - disc / 100))
                                        : null;
                                    const nextVariants = product.variants.map((v, idx) => {
                                      if (idx !== 0) return v;
                                      const { compareAtPrice: _c, ...rest } = v;
                                      return {
                                        ...rest,
                                        price: nextPrice,
                                        ...(nextCompareAt ? { compareAtPrice: nextCompareAt } : {}),
                                      };
                                    });
                                    try {
                                      await updateProductFieldsAdmin(product.id, {
                                        price: nextPrice,
                                        compareAtPrice: nextCompareAt,
                                        stock: nextStock,
                                        inStock: nextStock > 0,
                                        variants: nextVariants,
                                      });
                                      setEditingQuickId(null);
                                      setActionNotice({
                                        type: 'success',
                                        text: `Updated price & stock for "${product.name}".`,
                                      });
                                    } catch (err) {
                                      setActionNotice({
                                        type: 'error',
                                        text:
                                          err instanceof Error
                                            ? err.message
                                            : 'Unable to update price and stock.',
                                      });
                                    }
                                  }}
                                  className="px-2.5 py-1.5 rounded bg-[#113124] text-[#FAF7F0] text-xs font-semibold cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingQuickId(null)}
                                  className="px-2.5 py-1.5 rounded border border-[#E5DCC9] text-xs cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingQuickId(product.id);
                                  setQuickPrice(String(product.price));
                                  setQuickStock(String(product.stock));
                                }}
                                className="px-2.5 py-1.5 rounded border border-[#E5DCC9] hover:border-[#C49A3D] text-xs font-medium text-[#17201B] cursor-pointer"
                              >
                                Quick Price/Stock
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => resetEditor(product)}
                              aria-label={`Edit ${product.name}`}
                              className="p-2 rounded-lg border border-[#E5DCC9] hover:border-[#113124] text-[#113124] cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            {confirmDeleteId === product.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await deleteProductAdmin(product.id);
                                      setConfirmDeleteId(null);
                                      setActionNotice({
                                        type: 'success',
                                        text: `Deleted "${product.name}" from store catalog.`,
                                      });
                                    } catch (err) {
                                      setActionNotice({
                                        type: 'error',
                                        text:
                                          err instanceof Error
                                            ? err.message
                                            : 'Unable to delete product.',
                                      });
                                    }
                                  }}
                                  className="px-2.5 py-1.5 rounded bg-red-700 text-white text-xs font-semibold cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 rounded border border-[#E5DCC9] text-xs cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                aria-label={`Delete ${product.name}`}
                                className="p-2 rounded-lg border border-[#E5DCC9] hover:border-red-300 text-[#4c5750] hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ADD / EDIT PRODUCT */}
      {activeTab === 'editor' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Product Form Details */}
          <div className="lg:col-span-7 bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5DCC9]">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#113124]">
                {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className="text-xs font-semibold text-[#4c5750] hover:text-[#113124] cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Product Name
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Pampore Gold Reserve Saffron"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Category
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as CategoryId)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm cursor-pointer"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Origin / Craft Region
                </label>
                <input
                  type="text"
                  value={formOrigin}
                  onChange={(e) => setFormOrigin(e.target.value)}
                  placeholder="e.g. Shopian Valley Orchards"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Selling Price in INR (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  placeholder="1450"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={95}
                    value={formDiscount}
                    onChange={(e) => setFormDiscount(e.target.value)}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    placeholder="25"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Pack Size / Variant Label
                </label>
                <input
                  type="text"
                  value={formVariantLabel}
                  onChange={(e) => setFormVariantLabel(e.target.value)}
                  placeholder="e.g. 500g Jar or 5 kg Crate"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Special Offer Label (Optional)
                </label>
                <input
                  type="text"
                  value={formOfferLabel}
                  onChange={(e) => setFormOfferLabel(e.target.value)}
                  placeholder="e.g. Harvest Special"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Short Summary
                </label>
                <input
                  type="text"
                  value={formShortDesc}
                  onChange={(e) => setFormShortDesc(e.target.value)}
                  placeholder="One-line overview for search and previews"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#17201B] mb-1.5">
                  Full Product Description
                </label>
                <textarea
                  rows={4}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Describe origin, harvest quality, aroma, or craftsmanship details..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
              </div>
            </div>

            {/* Product Specifications Builder */}
            <div className="pt-4 border-t border-[#E5DCC9]">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4c5750] mb-2.5">
                Product Specifications
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newSpecInput}
                  onChange={(e) => setNewSpecInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSpec();
                    }
                  }}
                  placeholder="e.g. Weight: 5g · GI Tagged Pampore Harvest"
                  className="flex-1 px-3.5 py-2 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddSpec}
                  className="px-4 py-2 rounded-lg bg-[#113124] text-[#FAF7F0] text-xs font-semibold cursor-pointer"
                >
                  Add Spec
                </button>
              </div>
              <ul className="space-y-2">
                {formSpecs.map((spec, idx) => (
                  <li
                    key={`${spec}-${idx}`}
                    className="flex items-center justify-between gap-3 bg-[#FAF7F0] border border-[#E5DCC9] rounded-lg px-3.5 py-2 text-xs text-[#17201B]"
                  >
                    <span>{spec}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormSpecs((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-[#4c5750] hover:text-red-700 cursor-pointer"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#113124] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formFeatured}
                  onChange={(e) => setFormFeatured(e.target.checked)}
                  className="accent-[#113124] w-4 h-4 cursor-pointer"
                />
                <span>Feature in Homepage 4-Column Grid</span>
              </label>
            </div>
          </div>

          {/* Right: Multi-Image Laptop Upload & Publish Actions */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 space-y-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#113124]">
                  Product Photos
                </h3>
                <p className="text-xs text-[#4c5750] mt-1">
                  Select one or multiple photos from your laptop (stored in Firebase Storage).
                </p>
              </div>

              {/* File Upload Dropzone */}
              <label className="block border-2 border-dashed border-[#C49A3D]/60 hover:border-[#113124] bg-[#FAF7F0] rounded-xl p-6 text-center cursor-pointer transition-colors">
                <Upload className="w-7 h-7 text-[#9E7A28] mx-auto mb-2" />
                <span className="block text-sm font-semibold text-[#113124]">
                  Choose Photos from Laptop
                </span>
                <span className="block text-xs text-[#4c5750] mt-1">
                  JPG, PNG, or WebP · Up to 8 images per product
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void handleFilesSelected(e.target.files)}
                  className="sr-only"
                />
              </label>

              {/* Live Previews Grid */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  {imagePreviews.map((img, idx) => (
                    <div
                      key={img.id}
                      className="relative rounded-lg overflow-hidden border border-[#E5DCC9] bg-[#F2ECE0] aspect-[4/3]"
                    >
                      <img
                        src={img.previewUrl}
                        alt={`Preview ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute top-2 left-2 bg-[#113124] text-[#E5C982] text-[10px] font-semibold px-2 py-0.5 rounded">
                          Primary
                        </span>
                      )}
                      {img.uploading && (
                        <div className="absolute inset-0 bg-[#0B2219]/70 flex flex-col items-center justify-center text-white text-xs">
                          <span>Uploading {img.progress}%</span>
                        </div>
                      )}
                      {img.error && (
                        <div className="absolute inset-0 bg-red-900/85 p-2 flex items-center justify-center text-white text-[11px] text-center">
                          <span>{img.error}</span>
                        </div>
                      )}
                      <div className="absolute bottom-2 right-2 flex items-center gap-1">
                        {idx > 0 && !img.uploading && !img.error && (
                          <button
                            type="button"
                            onClick={() => {
                              setImagePreviews((prev) => {
                                const copy = [...prev];
                                const [picked] = copy.splice(idx, 1);
                                return [picked, ...copy];
                              });
                            }}
                            title="Set as primary cover photo"
                            className="p-1.5 rounded bg-[#FFFDF8]/90 text-[#113124] hover:bg-white cursor-pointer"
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setImagePreviews((prev) =>
                              prev.filter((item) => item.id !== img.id)
                            )
                          }
                          aria-label="Remove image"
                          className="p-1.5 rounded bg-[#FFFDF8]/90 text-red-700 hover:bg-white cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Optional Direct HTTPS Image Link */}
              <div className="pt-2 border-t border-[#E5DCC9]">
                <label className="block text-xs font-medium text-[#4c5750] mb-1.5">
                  Or paste an image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualUrl}
                    className="px-3 py-2 rounded-lg border border-[#113124] text-[#113124] text-xs font-semibold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Publish Controls Card */}
            <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 space-y-4">
              {editorNotice && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium flex items-start gap-2 ${
                    editorNotice.type === 'success'
                      ? 'bg-[#113124]/10 text-[#113124] border border-[#113124]/25'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {editorNotice.type === 'success' ? (
                    <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{editorNotice.text}</span>
                </div>
              )}

              <button
                type="button"
                disabled={savingProduct}
                onClick={() => void handleSaveProduct(true)}
                className="w-full py-3.5 px-6 rounded-lg bg-[#113124] hover:bg-[#184231] disabled:opacity-60 text-[#FAF7F0] text-sm font-bold transition-colors cursor-pointer"
              >
                {savingProduct
                  ? 'Saving to Storefront...'
                  : editingProduct
                  ? 'Save & Publish Changes'
                  : 'PUBLISH TO STOREFRONT'}
              </button>

              <button
                type="button"
                disabled={savingProduct}
                onClick={() => void handleSaveProduct(false)}
                className="w-full py-2.5 px-5 rounded-lg border border-[#E5DCC9] hover:border-[#113124] text-[#17201B] text-xs font-semibold transition-colors cursor-pointer"
              >
                Save as Unpublished Draft
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ORDER MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#4c5750] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search by order ID, customer name, phone, or city..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FFFDF8] text-sm focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setOrderStatusFilter('All')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  orderStatusFilter === 'All'
                    ? 'bg-[#113124] text-[#FAF7F0]'
                    : 'bg-[#FFFDF8] border border-[#E5DCC9] text-[#4c5750]'
                }`}
              >
                All ({orders.length})
              </button>
              {ORDER_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    orderStatusFilter === st
                      ? 'bg-[#113124] text-[#FAF7F0]'
                      : 'bg-[#FFFDF8] border border-[#E5DCC9] text-[#4c5750]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-12 text-center">
              <p className="font-display text-2xl font-semibold text-[#113124]">
                No orders match this filter
              </p>
              <p className="mt-2 text-sm text-[#4c5750]">
                New customer checkouts from the storefront will appear here in real time.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.orderNumber}
                  className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5DCC9]">
                    <div>
                      <p className="text-xs text-[#9E7A28] font-semibold uppercase tracking-wider">
                        Order #{order.orderNumber} · {order.createdAt}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-[#113124]">
                        {order.customer.fullName}
                      </h3>
                      <p className="text-xs text-[#4c5750] mt-0.5">
                        Phone: {order.customer.phone} · Email: {order.customer.email}
                      </p>
                      <p className="text-xs text-[#17201B] mt-1">
                        Delivery Address: {order.customer.address}, {order.customer.city},{' '}
                        {order.customer.state} — {order.customer.postalCode}
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2">
                      <span className="text-xl font-bold text-[#113124] tabular-nums">
                        {formatINR(order.total)}
                      </span>
                      <span className="text-xs text-[#4c5750]">
                        Payment: {order.paymentMethod}
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <label
                          htmlFor={`status-${order.orderNumber}`}
                          className="text-xs font-medium text-[#4c5750]"
                        >
                          Order Status:
                        </label>
                        <select
                          id={`status-${order.orderNumber}`}
                          value={order.status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value as OrderStatus;
                            try {
                              await updateOrderStatusAdmin(order.orderNumber, nextStatus);
                              setActionNotice({
                                type: 'success',
                                text: `Order #${order.orderNumber} updated to ${nextStatus}.`,
                              });
                            } catch (err) {
                              setActionNotice({
                                type: 'error',
                                text:
                                  err instanceof Error
                                    ? err.message
                                    : 'Failed to update order status.',
                              });
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#113124]/30 bg-[#FAF7F0] text-xs font-semibold text-[#113124] cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4c5750] mb-2">
                      Ordered Products
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {order.items.map((item) => (
                        <div
                          key={`${item.productId}-${item.variantId}`}
                          className="bg-[#FAF7F0] border border-[#E5DCC9]/80 rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[#17201B] truncate">
                              {item.name}
                            </p>
                            <p className="text-[#4c5750]">
                              {item.variantLabel} × {item.quantity}
                            </p>
                          </div>
                          <span className="font-semibold text-[#113124] tabular-nums shrink-0">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: WHATSAPP & STORE SETTINGS */}
      {activeTab === 'settings' && (() => {
        const phonePreview = settingsWhatsappPhone.trim()
          ? normalizeWhatsAppPhone(settingsWhatsappPhone)
          : null;
        const parsedDelivery = Math.max(0, Math.round(Number(settingsDeliveryCharge) || 0));
        const parsedThreshold = Math.max(0, Math.round(Number(settingsFreeThreshold) || 0));
        const sampleMessage = buildWhatsAppOrderMessage({
          storeName: settingsStoreName,
          customerName: 'Aarav Sharma',
          items: [
            {
              productId: 'sample-1',
              variantId: 'standard',
              variantLabel: '3 kg Crate',
              name: 'Kashmiri Apples',
              category: 'Kashmiri Apples',
              image: '',
              unitPrice: 450,
              quantity: 2,
            },
            {
              productId: 'sample-2',
              variantId: '500g',
              variantLabel: '500g Pack',
              name: 'Kashmiri Walnuts',
              category: 'Dry Fruits',
              image: '',
              unitPrice: 890,
              quantity: 1,
            },
          ],
          subtotal: 1790,
          shipping: parsedThreshold > 0 && 1790 >= parsedThreshold ? 0 : parsedDelivery,
          deliveryChargeConfigured: parsedDelivery,
          freeDeliveryThreshold: parsedThreshold,
          total:
            1790 + (parsedThreshold > 0 && 1790 >= parsedThreshold ? 0 : parsedDelivery),
        });
        const sampleLink =
          phonePreview && phonePreview.ok
            ? buildWhatsAppLink(phonePreview.normalized, sampleMessage, settingsWhatsappEnabled)
            : null;

        const handleSaveSettings = async (e: React.FormEvent) => {
          e.preventDefault();
          setSettingsNotice(null);
          const trimmedPhone = settingsWhatsappPhone.trim();
          if (trimmedPhone) {
            const check = normalizeWhatsAppPhone(trimmedPhone);
            if (!check.ok) {
              setSettingsNotice({
                type: 'error',
                text: check.error || 'Please enter a valid WhatsApp Business phone number.',
              });
              return;
            }
          }

          setSavingSettings(true);
          try {
            const saved = await saveStoreSettingsAdmin({
              storeName: settingsStoreName.trim() || 'KashurKart',
              whatsappPhone: trimmedPhone,
              whatsappEnabled: settingsWhatsappEnabled,
              deliveryCharge: parsedDelivery,
              freeDeliveryThreshold: parsedThreshold,
            });
            setSettingsWhatsappPhone(saved.whatsappPhone);
            setSettingsNotice({
              type: 'success',
              text: saved.whatsappPhone
                ? `WhatsApp Business settings saved (active number: ${saved.whatsappPhone}).`
                : 'Settings saved. Note: WhatsApp Business phone number is currently empty.',
            });
          } catch (err) {
            setSettingsNotice({
              type: 'error',
              text:
                err instanceof Error
                  ? err.message
                  : 'Unable to save WhatsApp settings.',
            });
          } finally {
            setSavingSettings(false);
          }
        };

        return (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-7 bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#E5DCC9]">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#113124]">
                    WhatsApp Business Ordering Settings
                  </h2>
                  <p className="text-xs text-[#4c5750] mt-1">
                    Configure the store WhatsApp Business phone number and delivery rates used on the Cart and Product pages.
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#15803D]/10 text-[#15803D] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-whatsapp-phone"
                    className="block text-xs font-semibold text-[#17201B] mb-1.5"
                  >
                    WhatsApp Business Phone Number (International format, default 91)
                  </label>
                  <input
                    id="admin-whatsapp-phone"
                    type="tel"
                    value={settingsWhatsappPhone}
                    onChange={(e) => {
                      setSettingsWhatsappPhone(e.target.value);
                      setSettingsNotice(null);
                    }}
                    placeholder="e.g. 919876543210 or 9876543210"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                  />
                  <p className="mt-1.5 text-xs text-[#4c5750]">
                    Must use international digits without <strong>+</strong>, spaces, or leading zeros (e.g. <strong>919876543210</strong>). 10-digit Indian numbers automatically default to country code <strong>91</strong>.
                  </p>
                  {phonePreview && (
                    <p
                      className={`mt-1.5 text-xs font-medium ${
                        phonePreview.ok ? 'text-[#15803D]' : 'text-red-700'
                      }`}
                    >
                      {phonePreview.ok
                        ? `Normalized wa.me format: ${phonePreview.normalized}`
                        : phonePreview.error}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-store-name"
                    className="block text-xs font-semibold text-[#17201B] mb-1.5"
                  >
                    Store Name in WhatsApp Greeting
                  </label>
                  <input
                    id="admin-store-name"
                    type="text"
                    value={settingsStoreName}
                    onChange={(e) => setSettingsStoreName(e.target.value)}
                    placeholder="KashurKart"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#C49A3D]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="admin-delivery-charge"
                      className="block text-xs font-semibold text-[#17201B] mb-1.5"
                    >
                      Standard Delivery Charge (₹)
                    </label>
                    <input
                      id="admin-delivery-charge"
                      type="number"
                      min={0}
                      max={50000}
                      value={settingsDeliveryCharge}
                      onChange={(e) => setSettingsDeliveryCharge(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-free-threshold"
                      className="block text-xs font-semibold text-[#17201B] mb-1.5"
                    >
                      Free Delivery Above Order (₹)
                    </label>
                    <input
                      id="admin-free-threshold"
                      type="number"
                      min={0}
                      max={1000000}
                      value={settingsFreeThreshold}
                      onChange={(e) => setSettingsFreeThreshold(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DCC9] bg-[#FAF7F0] text-sm tabular-nums"
                    />
                    <p className="mt-1 text-[11px] text-[#4c5750]">
                      Set to 0 to always charge the standard delivery fee.
                    </p>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#113124] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={settingsWhatsappEnabled}
                    onChange={(e) => setSettingsWhatsappEnabled(e.target.checked)}
                    className="accent-[#15803D] w-4 h-4 cursor-pointer"
                  />
                  <span>Enable WhatsApp ordering &amp; product contact buttons</span>
                </label>
              </div>

              {settingsNotice && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium flex items-start gap-2 ${
                    settingsNotice.type === 'success'
                      ? 'bg-[#113124]/10 text-[#113124] border border-[#113124]/25'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {settingsNotice.type === 'success' ? (
                    <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{settingsNotice.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#113124] hover:bg-[#184231] disabled:opacity-60 text-[#FAF7F0] text-sm font-bold transition-colors cursor-pointer"
              >
                {savingSettings ? 'Saving Settings...' : 'Save WhatsApp & Delivery Settings'}
              </button>
            </form>

            {/* Right: Live Message Preview */}
            <div className="lg:col-span-5 bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl p-6 space-y-4">
              <h3 className="font-display text-2xl font-semibold text-[#113124]">
                Sample WhatsApp Message Preview
              </h3>
              <p className="text-xs text-[#4c5750]">
                Customers review and manually send this structured summary in WhatsApp when clicking &ldquo;Order on WhatsApp&rdquo;.
              </p>

              <pre className="whitespace-pre-wrap font-sans text-xs bg-[#FAF7F0] border border-[#E5DCC9] rounded-lg p-4 text-[#17201B] leading-relaxed">
                {sampleMessage}
              </pre>

              {sampleLink?.ok && sampleLink.url ? (
                <a
                  href={sampleLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Test WhatsApp Link in New Tab</span>
                </a>
              ) : (
                <p className="text-xs text-[#9E7A28] font-medium">
                  Enter a valid WhatsApp Business phone number on the left to test the click-to-chat link.
                </p>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
