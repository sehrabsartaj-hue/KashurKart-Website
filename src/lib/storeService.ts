import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocFromServer,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from './firebase';
import { PRODUCTS } from '../data/products';
import { CartItem, OrderRecord, OrderStatus, Product, StoreSettings } from '../types';
import { DEFAULT_STORE_SETTINGS, normalizeWhatsAppPhone } from './whatsapp';

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 140) || 'kashurkart-item'
  );
}

function sanitizeId(value: string): string {
  return (
    value
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 120) || `kk-${Date.now()}`
  );
}

function mapFirestoreProduct(id: string, data: DocumentData): Product {
  const images = Array.isArray(data.images)
    ? data.images.filter((item): item is string => typeof item === 'string' && item.length > 0)
    : [];
  const primaryImage =
    typeof data.image === 'string' && data.image.length > 0
      ? data.image
      : images[0] || PRODUCTS[0].image;

  const specs = Array.isArray(data.specifications)
    ? data.specifications.filter((s): s is string => typeof s === 'string' && s.length > 0)
    : [];

  const price = typeof data.price === 'number' ? data.price : 0;
  const compareAtPrice =
    typeof data.compareAtPrice === 'number' && data.compareAtPrice > price
      ? data.compareAtPrice
      : undefined;

  const rawVariants = Array.isArray(data.variants) ? data.variants : [];
  const variants =
    rawVariants.length > 0
      ? rawVariants.map((v, idx) => ({
          id: typeof v?.id === 'string' ? v.id : `var-${idx + 1}`,
          label: typeof v?.label === 'string' ? v.label : 'Standard Pack',
          price: typeof v?.price === 'number' ? v.price : price,
          ...(typeof v?.compareAtPrice === 'number' && v.compareAtPrice > 0
            ? { compareAtPrice: v.compareAtPrice }
            : {}),
        }))
      : [
          {
            id: 'standard',
            label: 'Standard Pack',
            price,
            ...(compareAtPrice ? { compareAtPrice } : {}),
          },
        ];

  const galleryImages =
    images.length > 0
      ? images.map((src, idx) => ({
          src,
          focusClass: idx === 0 && typeof data.imageFocusClass === 'string' ? data.imageFocusClass : undefined,
          label: idx === 0 ? 'Primary View' : `View ${idx + 1}`,
        }))
      : [{ src: primaryImage, label: 'Primary View' }];

  const starterMatch = PRODUCTS.find((p) => p.id === id);

  return {
    id,
    slug: typeof data.slug === 'string' ? data.slug : slugify(String(data.name || id)),
    name: String(data.name || 'Kashmiri Treasure').slice(0, 160),
    category: data.category || 'Kashmiri Food',
    origin: typeof data.origin === 'string' && data.origin ? data.origin : 'Kashmir Valley',
    shortDescription:
      typeof data.shortDescription === 'string' && data.shortDescription
        ? data.shortDescription
        : String(data.description || '').slice(0, 180),
    description: String(data.description || ''),
    image: primaryImage,
    imageFocusClass:
      typeof data.imageFocusClass === 'string' ? data.imageFocusClass : undefined,
    images: images.length > 0 ? images : [primaryImage],
    galleryImages,
    price,
    compareAtPrice,
    discountPercent:
      typeof data.discountPercent === 'number'
        ? data.discountPercent
        : compareAtPrice && compareAtPrice > price
        ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
        : 0,
    stock: typeof data.stock === 'number' ? data.stock : 0,
    inStock: typeof data.inStock === 'boolean' ? data.inStock : Number(data.stock || 0) > 0,
    published: typeof data.published === 'boolean' ? data.published : true,
    featured: typeof data.featured === 'boolean' ? data.featured : true,
    rating: typeof data.rating === 'number' ? data.rating : 4.9,
    reviewCount: typeof data.reviewCount === 'number' ? data.reviewCount : 0,
    specialOfferLabel:
      typeof data.specialOfferLabel === 'string' && data.specialOfferLabel
        ? data.specialOfferLabel
        : undefined,
    specifications: specs,
    highlights: specs.length > 0 ? specs : starterMatch?.highlights || ['Authentic Kashmir Origin'],
    variants,
    reviews: starterMatch?.reviews || [],
  };
}

function getProductSortWeight(id: string, data: DocumentData): number {
  const starterIdx = PRODUCTS.findIndex((p) => p.id === id);
  if (starterIdx >= 0) return starterIdx;
  const createdMs = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : 0;
  // Newly added owner products appear at the top ahead of starter catalog items
  return -createdMs - 1;
}

function mapFirestoreOrder(id: string, data: DocumentData): OrderRecord {
  const createdTs = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
  const createdAtStr = createdTs
    ? createdTs.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Just now';

  const rawItems = Array.isArray(data.items) ? data.items : [];
  const items: CartItem[] = rawItems.map((item) => ({
    productId: String(item?.productId || ''),
    variantId: String(item?.variantId || 'standard'),
    variantLabel: String(item?.variantLabel || 'Standard'),
    name: String(item?.name || 'Kashmiri Item'),
    category: item?.category || 'Kashmiri Food',
    image: String(item?.image || PRODUCTS[0].image),
    unitPrice: Number(item?.unitPrice || 0),
    quantity: Number(item?.quantity || 1),
  }));

  return {
    orderNumber: String(data.orderNumber || id),
    customerUid: typeof data.customerUid === 'string' ? data.customerUid : undefined,
    createdAt: createdAtStr,
    createdAtMs: createdTs ? createdTs.getTime() : Date.now(),
    status: (data.status as OrderStatus) || 'Pending',
    customer: {
      fullName: String(data.customerName || ''),
      email: String(data.customerEmail || ''),
      phone: String(data.customerPhone || ''),
      address: String(data.deliveryAddress || ''),
      city: String(data.city || ''),
      state: String(data.state || ''),
      postalCode: String(data.postalCode || ''),
    },
    paymentMethod: data.paymentMethod || 'Card',
    items,
    subtotal: Number(data.subtotal || 0),
    discount: Number(data.discount || 0),
    promoCode: typeof data.promoCode === 'string' ? data.promoCode : undefined,
    shipping: Number(data.shipping || 0),
    total: Number(data.total || 0),
    estimatedDelivery: String(data.estimatedDelivery || ''),
  };
}

/**
 * Authoritatively checks via Firestore rules whether the currently signed-in
 * user is an authorized store owner without exposing credentials in client code.
 */
export async function verifyAdminAccess(): Promise<boolean> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return false;
  try {
    await getDocFromServer(doc(db, 'storeMeta', 'ownerAccess'));
    return true;
  } catch {
    return false;
  }
}

export function subscribeCatalogSeeded(
  onData: (seeded: boolean) => void
): () => void {
  return onSnapshot(
    doc(db, 'storeMeta', 'catalogState'),
    (snapshot) => {
      onData(snapshot.exists() && snapshot.data()?.catalogSeeded === true);
    },
    () => {}
  );
}

export function subscribePublishedProducts(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(collection(db, 'products'), where('published', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = [...snapshot.docs]
        .sort(
          (a, b) =>
            getProductSortWeight(a.id, a.data()) -
            getProductSortWeight(b.id, b.data())
        )
        .map((d) => mapFirestoreProduct(d.id, d.data()));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, 'products');
    }
  );
}

export function subscribeAllProductsAdmin(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void
): () => void {
  return onSnapshot(
    collection(db, 'products'),
    (snapshot) => {
      const list = [...snapshot.docs]
        .sort(
          (a, b) =>
            getProductSortWeight(a.id, a.data()) -
            getProductSortWeight(b.id, b.data())
        )
        .map((d) => mapFirestoreProduct(d.id, d.data()));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, 'products');
    }
  );
}

export async function seedDefaultProductsIfEmpty(): Promise<void> {
  try {
    const existingSnap = await getDocs(collection(db, 'products'));
    if (!existingSnap.empty) {
      await setDoc(doc(db, 'storeMeta', 'catalogState'), {
        catalogSeeded: true,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const batch = writeBatch(db);
    for (const prod of PRODUCTS) {
      const productRef = doc(db, 'products', prod.id);
      const specs = (prod.specifications || prod.highlights || []).slice(0, 12);
      const images = (prod.images && prod.images.length > 0 ? prod.images : [prod.image]).slice(0, 8);
      batch.set(productRef, {
        id: prod.id,
        slug: prod.slug,
        name: prod.name.slice(0, 160),
        category: prod.category,
        origin: prod.origin.slice(0, 140),
        shortDescription: prod.shortDescription.slice(0, 400),
        description: prod.description.slice(0, 4000),
        image: prod.image.slice(0, 2000),
        ...(prod.imageFocusClass ? { imageFocusClass: prod.imageFocusClass } : {}),
        images,
        price: prod.price,
        ...(prod.compareAtPrice ? { compareAtPrice: prod.compareAtPrice } : {}),
        discountPercent: prod.discountPercent || 0,
        stock: prod.stock,
        inStock: prod.stock > 0,
        published: true,
        featured: Boolean(prod.featured),
        rating: prod.rating,
        reviewCount: prod.reviewCount,
        ...(prod.specialOfferLabel ? { specialOfferLabel: prod.specialOfferLabel } : {}),
        specifications: specs,
        variants: prod.variants.slice(0, 8),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'storeMeta', 'catalogState'), {
      catalogSeeded: true,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export interface AdminProductPayload {
  id?: string;
  name: string;
  category: Product['category'];
  origin: string;
  shortDescription: string;
  description: string;
  images: string[];
  price: number;
  discountPercent: number;
  stock: number;
  published: boolean;
  featured: boolean;
  specialOfferLabel?: string;
  specifications: string[];
  variantLabel?: string;
}

export async function saveProductAdmin(
  payload: AdminProductPayload,
  existingProduct?: Product
): Promise<string> {
  const id = existingProduct
    ? existingProduct.id
    : sanitizeId(payload.id || `kk-${slugify(payload.name)}-${Date.now().toString(36)}`);
  const path = `products/${id}`;

  const cleanPrice = Math.max(0, Math.round(Number(payload.price) || 0));
  const cleanDiscount = Math.min(95, Math.max(0, Math.round(Number(payload.discountPercent) || 0)));
  const cleanStock = Math.max(0, Math.round(Number(payload.stock) || 0));
  const compareAtPrice =
    cleanDiscount > 0 ? Math.round(cleanPrice / (1 - cleanDiscount / 100)) : undefined;

  const cleanImages = payload.images
    .map((u) => u.trim())
    .filter((u) => u.length > 0 && u.length <= 2000)
    .slice(0, 8);
  const primaryImage = cleanImages[0] || existingProduct?.image || PRODUCTS[0].image;

  const cleanSpecs = payload.specifications
    .map((s) => s.trim().slice(0, 300))
    .filter(Boolean)
    .slice(0, 12);

  const buildFirstVariant = () => {
    if (existingProduct && existingProduct.variants.length > 0) {
      const { compareAtPrice: _removedCompare, ...baseVariant } = existingProduct.variants[0];
      return {
        ...baseVariant,
        label: payload.variantLabel?.trim() || baseVariant.label,
        price: cleanPrice,
        ...(compareAtPrice ? { compareAtPrice } : {}),
      };
    }
    return {
      id: 'standard',
      label: payload.variantLabel?.trim() || 'Standard Pack',
      price: cleanPrice,
      ...(compareAtPrice ? { compareAtPrice } : {}),
    };
  };

  const variants =
    existingProduct && existingProduct.variants.length > 0
      ? [buildFirstVariant(), ...existingProduct.variants.slice(1, 8)]
      : [buildFirstVariant()];

  const docData: Record<string, unknown> = {
    id,
    slug: slugify(payload.name),
    name: payload.name.trim().slice(0, 160),
    category: payload.category,
    origin: (payload.origin.trim() || 'Kashmir Valley').slice(0, 140),
    shortDescription: (
      payload.shortDescription.trim() || payload.description.trim().slice(0, 180)
    ).slice(0, 400),
    description: payload.description.trim().slice(0, 4000),
    image: primaryImage,
    images: cleanImages.length > 0 ? cleanImages : [primaryImage],
    price: cleanPrice,
    discountPercent: cleanDiscount,
    stock: cleanStock,
    inStock: cleanStock > 0,
    published: payload.published,
    featured: payload.featured,
    rating: existingProduct?.rating ?? 5.0,
    reviewCount: existingProduct?.reviewCount ?? 0,
    specifications: cleanSpecs,
    variants,
    updatedAt: serverTimestamp(),
  };

  if (compareAtPrice) {
    docData.compareAtPrice = compareAtPrice;
  }
  if (payload.specialOfferLabel?.trim()) {
    docData.specialOfferLabel = payload.specialOfferLabel.trim().slice(0, 80);
  } else if (cleanDiscount > 0) {
    docData.specialOfferLabel = `Save ${cleanDiscount}%`;
  }

  try {
    if (existingProduct) {
      const updateFields: Record<string, unknown> = { ...docData };
      delete updateFields.id;
      if (!compareAtPrice) {
        updateFields.compareAtPrice = deleteField();
      }
      if (!payload.specialOfferLabel?.trim() && cleanDiscount === 0) {
        updateFields.specialOfferLabel = deleteField();
      }
      await updateDoc(doc(db, 'products', id), updateFields);
    } else {
      await setDoc(doc(db, 'products', id), {
        ...docData,
        createdAt: serverTimestamp(),
      });
    }

    await setDoc(doc(db, 'storeMeta', 'catalogState'), {
      catalogSeeded: true,
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, existingProduct ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function updateProductFieldsAdmin(
  productId: string,
  updates: Partial<{
    price: number;
    stock: number;
    inStock: boolean;
    published: boolean;
    compareAtPrice: number | null;
    discountPercent: number;
    variants: Product['variants'];
  }>
): Promise<void> {
  const path = `products/${productId}`;
  const cleanUpdates: Record<string, unknown> = { ...updates, updatedAt: serverTimestamp() };
  if (updates.compareAtPrice === null) {
    cleanUpdates.compareAtPrice = deleteField();
  }
  try {
    await updateDoc(doc(db, 'products', productId), cleanUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function uploadProductImageToStorage(
  productId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const storagePath = `products/${sanitizeId(productId)}/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type || 'image/jpeg',
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => {
        reject(error);
      },
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function submitOrderToFirestore(order: OrderRecord): Promise<void> {
  const orderId = sanitizeId(order.orderNumber);
  const path = `orders/${orderId}`;

  const cleanItems = order.items.slice(0, 50).map((item) => ({
    productId: item.productId,
    variantId: item.variantId,
    variantLabel: item.variantLabel,
    name: item.name,
    category: item.category,
    image: item.image,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
  }));

  const payload: Record<string, unknown> = {
    orderNumber: orderId,
    status: 'Pending',
    customerName: order.customer.fullName.trim().slice(0, 120),
    customerEmail: order.customer.email.trim().slice(0, 160),
    customerPhone: order.customer.phone.trim().slice(0, 30),
    deliveryAddress: order.customer.address.trim().slice(0, 400),
    city: order.customer.city.trim().slice(0, 80),
    state: order.customer.state.trim().slice(0, 80),
    postalCode: order.customer.postalCode.trim().slice(0, 20),
    paymentMethod: order.paymentMethod,
    items: cleanItems,
    subtotal: order.subtotal,
    discount: order.discount,
    shipping: order.shipping,
    total: order.total,
    estimatedDelivery: order.estimatedDelivery.slice(0, 64),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (order.promoCode) {
    payload.promoCode = order.promoCode.slice(0, 32);
  }
  if (auth.currentUser?.uid) {
    payload.customerUid = auth.currentUser.uid;
  }

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeAllOrdersAdmin(
  onData: (orders: OrderRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  return onSnapshot(
    collection(db, 'orders'),
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapFirestoreOrder(d.id, d.data()))
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, 'orders');
    }
  );
}

export function subscribeCustomerOrders(
  uid: string,
  onData: (orders: OrderRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(collection(db, 'orders'), where('customerUid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapFirestoreOrder(d.id, d.data()))
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, 'orders');
    }
  );
}

export async function updateOrderStatusAdmin(
  orderNumber: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderNumber}`;
  try {
    await updateDoc(doc(db, 'orders', orderNumber), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function mapStoreSettings(data?: DocumentData): StoreSettings {
  if (!data) return DEFAULT_STORE_SETTINGS;
  return {
    storeName:
      typeof data.storeName === 'string' && data.storeName.trim()
        ? data.storeName.trim().slice(0, 80)
        : DEFAULT_STORE_SETTINGS.storeName,
    whatsappPhone:
      typeof data.whatsappPhone === 'string' ? data.whatsappPhone.trim().slice(0, 20) : '',
    whatsappEnabled:
      typeof data.whatsappEnabled === 'boolean'
        ? data.whatsappEnabled
        : DEFAULT_STORE_SETTINGS.whatsappEnabled,
    deliveryCharge:
      typeof data.deliveryCharge === 'number' && data.deliveryCharge >= 0
        ? data.deliveryCharge
        : DEFAULT_STORE_SETTINGS.deliveryCharge,
    freeDeliveryThreshold:
      typeof data.freeDeliveryThreshold === 'number' && data.freeDeliveryThreshold >= 0
        ? data.freeDeliveryThreshold
        : DEFAULT_STORE_SETTINGS.freeDeliveryThreshold,
  };
}

export function subscribeStoreSettings(
  onData: (settings: StoreSettings) => void,
  onError?: (err: Error) => void
): () => void {
  return onSnapshot(
    doc(db, 'storeMeta', 'storeSettings'),
    (snapshot) => {
      onData(mapStoreSettings(snapshot.exists() ? snapshot.data() : undefined));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function saveStoreSettingsAdmin(
  settings: StoreSettings
): Promise<StoreSettings> {
  const rawPhone = settings.whatsappPhone.trim();
  let normalizedPhone = '';
  if (rawPhone) {
    const check = normalizeWhatsAppPhone(rawPhone);
    if (!check.ok) {
      throw new Error(check.error || 'Invalid WhatsApp Business phone number.');
    }
    normalizedPhone = check.normalized;
  }

  const cleanPayload: StoreSettings = {
    storeName: (settings.storeName.trim() || 'KashurKart').slice(0, 80),
    whatsappPhone: normalizedPhone,
    whatsappEnabled: Boolean(settings.whatsappEnabled),
    deliveryCharge: Math.min(50000, Math.max(0, Math.round(Number(settings.deliveryCharge) || 0))),
    freeDeliveryThreshold: Math.min(
      1000000,
      Math.max(0, Math.round(Number(settings.freeDeliveryThreshold) || 0))
    ),
  };

  const path = 'storeMeta/storeSettings';
  try {
    await setDoc(doc(db, 'storeMeta', 'storeSettings'), {
      ...cleanPayload,
      updatedAt: serverTimestamp(),
    });
    return cleanPayload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
