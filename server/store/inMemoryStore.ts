import bcrypt from 'bcryptjs';
import { INITIAL_PRODUCTS, ProductData } from '../data/initialProducts.js';
import { INITIAL_CATEGORIES, CategorySeed } from '../data/initialCategories.js';

export interface StoreAddress {
  id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

export interface StoreUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'admin';
  addresses: StoreAddress[];
  createdAt: string;
}

export interface StoreOrderItem {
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

export interface StoreOrder {
  id: string;
  orderId: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  items: StoreOrderItem[];
  shippingAddress: Omit<StoreAddress, 'id' | 'isDefault'>;
  paymentMethod: 'COD' | 'STORE_PICKUP';
  paymentStatus: 'Pending' | 'Completed';
  subtotal: number;
  deliveryCharge: number;
  savings: number;
  total: number;
  status: 'Processing' | 'Confirmed' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  estimatedDeliveryDate: string;
  createdAt: string;
}

export interface StoreEnquiry {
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
  status: 'New' | 'Contacted' | 'Resolved';
  notes?: string;
  createdAt: string;
}

export interface StoreMedia {
  id: string;
  filename: string;
  mimeType: string;
  data: Buffer;
  size: number;
  createdAt: string;
}

export interface StoreSettingsData {
  key: string;
  shopName: string;
  tagline: string;
  whatsappDisplay: string;
  whatsappInternational: string;
  address: string;
  mapsAddress: string;
  email: string;
  hours: string;
  announcement: string;
  freeDeliveryThreshold: number;
  standardDeliveryCharge: number;
}

export interface StoreActivityItem {
  id: string;
  action: string;
  entityType: 'product' | 'category' | 'order' | 'enquiry' | 'settings' | 'auth';
  entityId?: string;
  summary: string;
  actorEmail?: string;
  createdAt: string;
}

class InMemoryStore {
  private users: Map<string, StoreUser> = new Map();
  private products: Map<string, ProductData> = new Map();
  private categories: Map<string, CategorySeed> = new Map();
  private orders: Map<string, StoreOrder> = new Map();
  private enquiries: Map<string, StoreEnquiry> = new Map();
  private media: Map<string, StoreMedia> = new Map();
  private activityLogs: StoreActivityItem[] = [];
  private settings: StoreSettingsData = {
    key: 'primary',
    shopName: 'KGN GARMENTS',
    tagline: 'Premium Denim & Contemporary Jeans',
    whatsappDisplay: '+91 7838359013',
    whatsappInternational: '9197838359013',
    address: 'Muradi Road, Batla House, Okhla, New Delhi, Delhi 110025, India.',
    mapsAddress: 'Muradi Road, Batla House Chowk, Okhla, New Delhi, Delhi 110025, India.',
    email: 'care@kgngarments.in',
    hours: 'Mon – Sun, 10:30 AM – 9:30 PM IST',
    announcement: 'Batla House, Okhla, New Delhi • Free Delivery on orders ₹1,499+ • WhatsApp Orders Open',
    freeDeliveryThreshold: 1499,
    standardDeliveryCharge: 79,
  };
  private initialized = false;

  constructor() {
    this.seed();
  }

  private seed() {
    if (this.initialized) return;

    INITIAL_CATEGORIES.forEach((cat) => {
      this.categories.set(cat.key, { ...cat });
    });

    INITIAL_PRODUCTS.forEach((product) => {
      this.products.set(product.id, { ...product });
    });

    const salt = bcrypt.genSaltSync(10);

    // Seed Admin account from env (fallback only for local dev)
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@kgngarments.in').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'KgnAdmin@2026';
    const adminUser: StoreUser = {
      id: 'usr_admin_001',
      name: 'KGN Store Owner',
      email: adminEmail,
      passwordHash: bcrypt.hashSync(adminPassword, salt),
      role: 'admin',
      addresses: [],
      createdAt: new Date().toISOString(),
    };
    this.users.set(adminUser.id, adminUser);

    // Seed Demo Customer account
    const demoPasswordHash = bcrypt.hashSync('demo12345', salt);
    const demoUserId = 'usr_demo_001';
    const demoUser: StoreUser = {
      id: demoUserId,
      name: 'Ashad Iqbal',
      email: 'demo@kgngarments.in',
      passwordHash: demoPasswordHash,
      role: 'customer',
      addresses: [
        {
          id: 'addr_001',
          fullName: 'Ashad Iqbal',
          phone: '+91 98765 43210',
          street: 'Muradi Road, Batla House, Okhla',
          city: 'New Delhi',
          state: 'Delhi',
          postalCode: '110025',
          isDefault: true,
        },
      ],
      createdAt: new Date().toISOString(),
    };
    this.users.set(demoUserId, demoUser);

    const p1 = INITIAL_PRODUCTS[0];
    const p2 = INITIAL_PRODUCTS[12];
    const sampleOrder: StoreOrder = {
      id: 'ord_sample_001',
      orderId: 'KGN-20261115-4021',
      userId: demoUserId,
      customerName: demoUser.name,
      customerEmail: demoUser.email,
      items: [
        {
          productId: p1.id,
          name: p1.name,
          brand: p1.brand,
          price: p1.price,
          originalPrice: p1.originalPrice,
          quantity: 1,
          selectedSize: '32',
          selectedColor: p1.colors[0],
          image: p1.images[0],
        },
        {
          productId: p2.id,
          name: p2.name,
          brand: p2.brand,
          price: p2.price,
          originalPrice: p2.originalPrice,
          quantity: 1,
          selectedSize: '32',
          selectedColor: p2.colors[0],
          image: p2.images[0],
        },
      ],
      shippingAddress: {
        fullName: demoUser.addresses[0].fullName,
        phone: demoUser.addresses[0].phone,
        street: demoUser.addresses[0].street,
        city: demoUser.addresses[0].city,
        state: demoUser.addresses[0].state,
        postalCode: demoUser.addresses[0].postalCode,
      },
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      subtotal: p1.price + p2.price,
      deliveryCharge: 0,
      savings: p1.originalPrice - p1.price + (p2.originalPrice - p2.price),
      total: p1.price + p2.price,
      status: 'Processing',
      estimatedDeliveryDate: new Date(Date.now() + 3 * 86400000).toLocaleDateString('en-IN', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    };
    this.orders.set(sampleOrder.orderId, sampleOrder);

    this.enquiries.set('enq_001', {
      id: 'enq_001',
      name: 'Imran Khan',
      phone: '+91 98112 34567',
      productId: p1.id,
      productName: p1.name,
      category: 'Wide Leg Jeans',
      color: 'Sky Blue',
      size: '32',
      message: 'Interested in wholesale & retail pricing for Sky Blue Wide Leg Jeans (Size 32).',
      channel: 'whatsapp',
      status: 'New',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
    });

    this.activityLogs.push({
      id: 'act_001',
      action: 'STORE_INITIALIZED',
      entityType: 'settings',
      summary: 'KGN GARMENTS catalogue seeded with 6 categories & 36 jeans products',
      createdAt: new Date().toISOString(),
    });

    this.initialized = true;
  }

  // User Operations
  getUserByEmail(email: string): StoreUser | undefined {
    const cleanEmail = email.toLowerCase().trim();
    return Array.from(this.users.values()).find((u) => u.email.toLowerCase() === cleanEmail);
  }

  getUserById(id: string): StoreUser | undefined {
    return this.users.get(id);
  }

  createUser(user: Omit<StoreUser, 'id' | 'createdAt'>): StoreUser {
    const id = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newUser: StoreUser = { ...user, id, createdAt: new Date().toISOString() };
    this.users.set(id, newUser);
    return newUser;
  }

  updateUser(id: string, updates: Partial<StoreUser>): StoreUser | undefined {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  // Address Operations
  addAddress(userId: string, address: Omit<StoreAddress, 'id'>): StoreAddress | undefined {
    const user = this.users.get(userId);
    if (!user) return undefined;
    const id = `addr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newAddress: StoreAddress = { ...address, id };
    if (newAddress.isDefault) {
      user.addresses.forEach((a) => (a.isDefault = false));
    } else if (user.addresses.length === 0) {
      newAddress.isDefault = true;
    }
    user.addresses.push(newAddress);
    return newAddress;
  }

  updateAddress(userId: string, addressId: string, updates: Partial<StoreAddress>): StoreAddress | undefined {
    const user = this.users.get(userId);
    if (!user) return undefined;
    const index = user.addresses.findIndex((a) => a.id === addressId);
    if (index === -1) return undefined;
    if (updates.isDefault) user.addresses.forEach((a) => (a.isDefault = false));
    user.addresses[index] = { ...user.addresses[index], ...updates };
    return user.addresses[index];
  }

  deleteAddress(userId: string, addressId: string): boolean {
    const user = this.users.get(userId);
    if (!user) return false;
    const initialLen = user.addresses.length;
    user.addresses = user.addresses.filter((a) => a.id !== addressId);
    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    return user.addresses.length < initialLen;
  }

  // Product Operations
  getAllProducts(): ProductData[] {
    return Array.from(this.products.values());
  }

  getProductById(id: string): ProductData | undefined {
    return this.products.get(id);
  }

  createProduct(product: ProductData): ProductData {
    this.products.set(product.id, product);
    return product;
  }

  updateProduct(id: string, updates: Partial<ProductData>): ProductData | undefined {
    const existing = this.products.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, id };
    this.products.set(id, updated);
    return updated;
  }

  deleteProduct(id: string): boolean {
    return this.products.delete(id);
  }

  updateProductStock(id: string, delta: number): boolean {
    const product = this.products.get(id);
    if (!product) return false;
    if (product.stock + delta < 0) return false;
    product.stock += delta;
    return true;
  }

  // Category Operations
  getAllCategories(): CategorySeed[] {
    return Array.from(this.categories.values()).sort((a, b) => a.displayOrder - b.displayOrder);
  }

  updateCategory(key: string, updates: Partial<CategorySeed>): CategorySeed | undefined {
    const existing = this.categories.get(key);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, key: existing.key };
    this.categories.set(key, updated);
    return updated;
  }

  // Order Operations
  createOrder(orderData: Omit<StoreOrder, 'id' | 'createdAt'>): StoreOrder {
    const id = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newOrder: StoreOrder = { ...orderData, id, createdAt: new Date().toISOString() };
    this.orders.set(newOrder.orderId, newOrder);
    return newOrder;
  }

  getAllOrders(): StoreOrder[] {
    return Array.from(this.orders.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getOrdersByUserId(userId: string): StoreOrder[] {
    return this.getAllOrders().filter((o) => o.userId === userId);
  }

  getOrderByOrderId(orderId: string): StoreOrder | undefined {
    return this.orders.get(orderId);
  }

  updateOrderStatus(orderId: string, status: StoreOrder['status']): StoreOrder | undefined {
    const order = this.orders.get(orderId);
    if (!order) return undefined;
    order.status = status;
    return order;
  }

  // Enquiry Operations
  createEnquiry(data: Omit<StoreEnquiry, 'id' | 'createdAt' | 'status'>): StoreEnquiry {
    const id = `enq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const enq: StoreEnquiry = { ...data, id, status: 'New', createdAt: new Date().toISOString() };
    this.enquiries.set(id, enq);
    return enq;
  }

  getAllEnquiries(): StoreEnquiry[] {
    return Array.from(this.enquiries.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  updateEnquiry(id: string, updates: Partial<StoreEnquiry>): StoreEnquiry | undefined {
    const existing = this.enquiries.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, id };
    this.enquiries.set(id, updated);
    return updated;
  }

  // Media Operations
  saveMedia(media: Omit<StoreMedia, 'createdAt'>): StoreMedia {
    const item: StoreMedia = { ...media, createdAt: new Date().toISOString() };
    this.media.set(item.id, item);
    return item;
  }

  getMedia(id: string): StoreMedia | undefined {
    return this.media.get(id);
  }

  // Settings Operations
  getSettings(): StoreSettingsData {
    return { ...this.settings };
  }

  updateSettings(updates: Partial<StoreSettingsData>): StoreSettingsData {
    this.settings = { ...this.settings, ...updates, key: 'primary' };
    return { ...this.settings };
  }

  // Activity Log Operations
  addActivity(entry: Omit<StoreActivityItem, 'id' | 'createdAt'>): void {
    this.activityLogs.unshift({
      ...entry,
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    });
    if (this.activityLogs.length > 50) {
      this.activityLogs.length = 50;
    }
  }

  getRecentActivity(limit = 20): StoreActivityItem[] {
    return this.activityLogs.slice(0, limit);
  }
}

export const inMemoryStore = new InMemoryStore();
