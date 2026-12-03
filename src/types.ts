export type CategoryId =
  | 'Kashmiri Apples'
  | 'Dry Fruits'
  | 'Saffron and Spices'
  | 'Kashmiri Food'
  | 'Handicrafts'
  | 'Clothing';

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  compareAtPrice?: number;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  origin: string;
  shortDescription: string;
  description: string;
  image: string;
  imageFocusClass?: string;
  images?: string[];
  galleryImages?: { src: string; focusClass?: string; label: string }[];
  price: number;
  compareAtPrice?: number;
  discountPercent?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  published: boolean;
  featured?: boolean;
  specialOfferLabel?: string;
  specifications?: string[];
  variants: ProductVariant[];
  highlights: string[];
  reviews: ProductReview[];
}

export interface CategoryInfo {
  id: CategoryId;
  title: string;
  subtitle: string;
  itemCountLabel: string;
  image: string;
  imageFocusClass?: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  name: string;
  category: CategoryId;
  image: string;
  imageFocusClass?: string;
  unitPrice: number;
  quantity: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface OrderRecord {
  orderNumber: string;
  customerUid?: string;
  createdAt: string;
  createdAtMs?: number;
  status: OrderStatus;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
  };
  paymentMethod: 'Card' | 'UPI' | 'Cash on Delivery';
  items: CartItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  shipping: number;
  total: number;
  estimatedDelivery: string;
}

export interface Testimonial {
  id: string;
  name: string;
  roleAndLocation: string;
  purchasedItem: string;
  quote: string;
  rating: number;
}

export interface StoreSettings {
  storeName: string;
  whatsappPhone: string;
  whatsappEnabled: boolean;
  deliveryCharge: number;
  freeDeliveryThreshold: number;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop'; category?: CategoryId | 'All'; search?: string; offersOnly?: boolean }
  | { page: 'product'; productId: string }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'confirmation'; orderNumber: string }
  | { page: 'account' }
  | { page: 'admin' };
