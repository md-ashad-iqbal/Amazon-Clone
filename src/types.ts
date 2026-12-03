export type CategoryKey =
  | 'wide-leg-jeans'
  | 'bootcut-jeans'
  | 'straight-fit-jeans'
  | 'relaxed-fit-jeans'
  | 'baggy-jeans'
  | 'slim-fit-jeans';

export type JeansColor =
  | 'Sky Blue'
  | 'Light Blue'
  | 'Classic Blue'
  | 'Dark Blue'
  | 'Black'
  | 'Faded Black'
  | 'Dusty Black'
  | 'Grey'
  | 'Washed Blue';

export interface Category {
  key: CategoryKey;
  label: string;
  description: string;
  bannerImage: string;
  cardImage: string;
  productCount?: number;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: CategoryKey;
  subcategory: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  stock: number;
  images: string[];
  colors: string[];
  sizes: string[];
  fabric: string;
  fit: string;
  description: string;
  specs: Record<string, string>;
  featured: boolean;
  bestSeller: boolean;
  newArrival?: boolean;
  trending?: boolean;
  published?: boolean;
  createdAt: string;
  updatedAt?: string;
  deliveryDays: number;
  tags?: string[];
}

export interface ProductFilters {
  query?: string;
  category?: CategoryKey;
  color?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  brands?: string[];
  inStockOnly?: boolean;
  minDiscount?: number;
  dealsOnly?: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  trending?: boolean;
}

export type SortKey =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'newest'
  | 'bestseller';

export interface ProductListQuery extends ProductFilters {
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}

export interface ProductListResult {
  items: Product[];
  total: number;
  page: number;
  pageCount: number;
}

export interface CartLine {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  lineTotal: number;
  lineSavings: number;
}

export interface CartSummary {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  savings: number;
  deliveryCharge: number;
  total: number;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  addresses: Address[];
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  image: string;
}

export type OrderStatus =
  | 'Processing'
  | 'Confirmed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';
export type PaymentMethod = 'COD' | 'STORE_PICKUP';

export interface Order {
  id: string;
  orderId: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  items: OrderItem[];
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Pending' | 'Completed';
  subtotal: number;
  deliveryCharge: number;
  savings: number;
  total: number;
  status: OrderStatus;
  estimatedDeliveryDate: string;
  createdAt: string;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Resolved';

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  productId?: string;
  productName?: string;
  category?: string;
  color?: string;
  size?: string;
  message: string;
  channel: 'whatsapp' | 'contact_form';
  status: EnquiryStatus;
  notes?: string;
  createdAt: string;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  entityType: 'product' | 'category' | 'order' | 'enquiry' | 'settings' | 'auth';
  entityId?: string;
  summary: string;
  actorEmail?: string;
  createdAt: string;
}
