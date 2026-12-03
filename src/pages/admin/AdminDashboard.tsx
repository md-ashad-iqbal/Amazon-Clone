import { useCallback, useEffect, useMemo, useState, FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Boxes,
  Edit3,
  Eye,
  EyeOff,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import BrandLogo from '@/components/common/BrandLogo';
import ProductFormModal from '@/components/admin/ProductFormModal';
import { compressAndUploadImage } from '@/utils/imageUpload';
import { CATEGORY_LABELS } from '@/data/categories';
import { useAuth } from '@/context/AuthContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { apiClient } from '@/services/api';
import type {
  ActivityLogItem,
  Category,
  Enquiry,
  EnquiryStatus,
  Order,
  OrderStatus,
  Product,
} from '@/types';
import { formatINR } from '@/utils/format';

type TabKey =
  | 'overview'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'enquiries'
  | 'settings';

interface AnalyticsData {
  totalProducts: number;
  publishedProducts: number;
  totalCategories: number;
  inStockCount: number;
  outOfStockCount: number;
  lowStockCount: number;
  lowStockProducts: { id: string; name: string; category: string; stock: number }[];
  productsByCategory: { key: string; label: string; count: number; inStock: number }[];
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalEnquiries: number;
  newEnquiries: number;
  recentActivity: ActivityLogItem[];
}

const ORDER_STATUSES: OrderStatus[] = [
  'Processing',
  'Confirmed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const ENQUIRY_STATUSES: EnquiryStatus[] = ['New', 'Contacted', 'Resolved'];

export default function AdminDashboard() {
  const { isAuthenticated, isAdmin, isLoading, user, logout } = useAuth();
  const { settings, refreshSettings, openWhatsApp } = useStoreSettings();
  const navigate = useNavigate();

  const [tab, setTab] = useState<TabKey>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Product filters & modal
  const [prodSearch, setProdSearch] = useState('');
  const [prodCategoryFilter, setProdCategoryFilter] = useState('');
  const [modalProduct, setModalProduct] = useState<Product | null | undefined>(undefined);

  // Bulk price adjustment
  const [bulkCategory, setBulkCategory] = useState('');
  const [bulkMode, setBulkMode] = useState<'percent' | 'flat'>('percent');
  const [bulkAmount, setBulkAmount] = useState('');

  // Inventory filter & inline edits
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'low' | 'out'>('all');
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});

  // Category edit state
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catDesc, setCatDesc] = useState('');
  const [catBanner, setCatBanner] = useState('');
  const [catCard, setCatCard] = useState('');
  const [uploadingCatImg, setUploadingCatImg] = useState(false);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Admin password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [anRes, prRes, catRes, ordRes, enqRes] = await Promise.all([
        apiClient.get('/admin/analytics'),
        apiClient.get('/admin/products'),
        apiClient.get('/products/categories'),
        apiClient.get('/admin/orders'),
        apiClient.get('/admin/enquiries'),
      ]);
      if (anRes.data.success) setAnalytics(anRes.data.analytics);
      if (prRes.data.success) setProducts(prRes.data.products || []);
      if (catRes.data.success) setCategories(catRes.data.categories || []);
      if (ordRes.data.success) setOrders(ordRes.data.orders || []);
      if (enqRes.data.success) setEnquiries(enqRes.data.enquiries || []);
    } catch {
      toast.error('Failed to load admin dashboard data.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      loadAll();
    }
  }, [isAuthenticated, isAdmin, loadAll]);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (prodCategoryFilter && p.category !== prodCategoryFilter) return false;
      if (prodSearch.trim()) {
        const q = prodSearch.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.fit.toLowerCase().includes(q) ||
          p.colors.some((c) => c.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [products, prodCategoryFilter, prodSearch]);

  const inventoryProducts = useMemo(() => {
    return products.filter((p) => {
      if (inventoryFilter === 'low') return p.stock > 0 && p.stock <= 5;
      if (inventoryFilter === 'out') return p.stock <= 0;
      return true;
    });
  }, [products, inventoryFilter]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6]">
        <p className="text-sm font-semibold text-slate-600">Verifying Admin Session...</p>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleDeleteProduct = async (product: Product) => {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await apiClient.delete(`/admin/products/${product.id}`);
      toast.success('Product deleted.');
      loadAll();
    } catch {
      toast.error('Could not delete product.');
    }
  };

  const handleToggleProductField = async (
    product: Product,
    field: 'published' | 'featured' | 'bestSeller' | 'newArrival' | 'trending',
  ) => {
    const nextValue = field === 'published' ? product.published === false : !product[field];
    try {
      await apiClient.put(`/admin/products/${product.id}`, { [field]: nextValue });
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, [field]: nextValue } : p)),
      );
      toast.success('Updated product.');
    } catch {
      toast.error('Failed to update product.');
    }
  };

  const handleBulkPriceSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const num = Number(bulkAmount);
    if (!num) {
      toast.error('Enter a non-zero increase or decrease amount.');
      return;
    }
    try {
      const res = await apiClient.patch('/admin/products/bulk-price', {
        category: bulkCategory || undefined,
        mode: bulkMode,
        amount: num,
      });
      toast.success(res.data.message || 'Prices updated!');
      setBulkAmount('');
      loadAll();
    } catch {
      toast.error('Bulk price update failed.');
    }
  };

  const handleUpdateStock = async (productId: string, newStock: number) => {
    const clean = Math.max(0, Math.round(newStock));
    try {
      await apiClient.put(`/admin/products/${productId}`, { stock: clean });
      toast.success(`Stock updated to ${clean}`);
      loadAll();
    } catch {
      toast.error('Failed to update stock.');
    }
  };

  const openCategoryEdit = (cat: Category) => {
    setEditingCat(cat);
    setCatDesc(cat.description);
    setCatBanner(cat.bannerImage);
    setCatCard(cat.cardImage);
  };

  const handleCategoryImageUpload = async (
    files: FileList | null,
    target: 'banner' | 'card',
  ) => {
    if (!files?.[0]) return;
    setUploadingCatImg(true);
    try {
      const url = await compressAndUploadImage(files[0]);
      if (target === 'banner') setCatBanner(url);
      else setCatCard(url);
      toast.success('Category image uploaded!');
    } catch {
      toast.error('Image upload failed.');
    } finally {
      setUploadingCatImg(false);
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    try {
      await apiClient.put(`/admin/categories/${editingCat.key}`, {
        description: catDesc,
        bannerImage: catBanner,
        cardImage: catCard,
      });
      toast.success(`Updated ${editingCat.label}`);
      setEditingCat(null);
      loadAll();
    } catch {
      toast.error('Could not update category.');
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await apiClient.put(`/admin/orders/${orderId}/status`, { status });
      toast.success(`Order ${orderId} marked as ${status}`);
      loadAll();
    } catch {
      toast.error('Failed to update order status.');
    }
  };

  const handleEnquiryUpdate = async (id: string, status: EnquiryStatus) => {
    try {
      await apiClient.put(`/admin/enquiries/${id}`, { status });
      toast.success('Enquiry status updated.');
      loadAll();
    } catch {
      toast.error('Failed to update enquiry.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await apiClient.put('/admin/settings', settingsForm);
      await refreshSettings();
      toast.success('Store settings saved!');
      loadAll();
    } catch {
      toast.error('Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.put('/auth/password', { currentPassword, newPassword });
      toast.success('Admin password updated!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast.error(axiosErr.response?.data?.message || 'Could not update password.');
    }
  };

  const NAV_ITEMS: { key: TabKey; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'products', label: 'Products', icon: ShoppingBag, badge: products.length },
    { key: 'categories', label: 'Categories', icon: FolderKanban, badge: categories.length },
    { key: 'inventory', label: 'Inventory', icon: Boxes, badge: analytics?.lowStockCount || undefined },
    { key: 'orders', label: 'Orders', icon: Package, badge: analytics?.pendingOrders || undefined },
    { key: 'enquiries', label: 'Enquiries', icon: MessageSquare, badge: analytics?.newEnquiries || undefined },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-navy-900 p-5 text-white">
      <div>
        <div className="flex items-center justify-between">
          <Link to="/">
            <BrandLogo variant="light" compact />
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-5 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brass-400">
          Store Management
        </p>

        <nav className="mt-2 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setTab(item.key);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-brass-500 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-navy-800 text-brass-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-navy-700 pt-4">
        <div className="px-2">
          <p className="truncate text-xs font-bold text-white">{user?.name}</p>
          <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
        </div>
        <Link
          to="/"
          className="block rounded-xl border border-navy-700 px-3 py-2 text-center text-xs font-semibold text-slate-200 hover:bg-navy-800"
        >
          View Live Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600/20 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-600 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF9F6]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-900/60" onClick={() => setMobileNavOpen(false)} />
          <div className="relative z-10 h-full w-64">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="min-w-0 flex-1">
        {/* Top Mobile/Desktop Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin navigation"
              className="rounded-lg border border-slate-200 p-2 text-navy-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-serif text-xl font-bold capitalize text-navy-900 sm:text-2xl">
                {tab === 'overview' ? 'Dashboard Overview' : `${tab} Management`}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Changes save to the backend and reflect immediately on the live store
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setModalProduct(null)}
            className="btn-primary px-4 py-2 text-xs"
          >
            <Plus className="h-4 w-4 text-brass-400" />
            <span className="hidden sm:inline">Add Jeans</span>
            <span className="sm:hidden">Add</span>
          </button>
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          {loadingData && !analytics ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
              ))}
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {tab === 'overview' && analytics && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <StatCard label="Total Products" value={analytics.totalProducts} sub={`${analytics.publishedProducts} published`} />
                    <StatCard label="Categories" value={analytics.totalCategories} sub="Exclusive Jeans Fits" />
                    <StatCard label="In-Stock Styles" value={analytics.inStockCount} sub={`${analytics.outOfStockCount} out of stock`} tone="emerald" />
                    <StatCard label="Orders & Enquiries" value={analytics.totalOrders} sub={`${analytics.totalEnquiries} enquiries (${analytics.newEnquiries} new)`} tone="amber" />
                  </div>

                  {/* Low stock alert */}
                  {analytics.lowStockCount > 0 && (
                    <div className="rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-amber-900">
                          <AlertTriangle className="h-5 w-5 text-amber-600" />
                          <h2 className="text-sm font-bold">
                            Low Stock Alerts ({analytics.lowStockCount} styles at ≤ 5 pairs)
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setInventoryFilter('low');
                            setTab('inventory');
                          }}
                          className="text-xs font-bold text-navy-900 underline"
                        >
                          Manage Inventory
                        </button>
                      </div>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {analytics.lowStockProducts.map((p) => (
                          <li key={p.id} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
                            {p.name}: <strong>{p.stock} left</strong>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid gap-6 lg:grid-cols-2">
                    {/* Products by Category */}
                    <section className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
                      <h2 className="text-base font-bold text-navy-900">Products by Jeans Category</h2>
                      <div className="mt-4 space-y-3">
                        {analytics.productsByCategory.map((row) => (
                          <div key={row.key} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold">
                              <span className="text-slate-700">{row.label}</span>
                              <span className="text-navy-900">
                                {row.count} styles ({row.inStock} in stock)
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-navy-900"
                                style={{
                                  width: `${Math.min(100, (row.count / Math.max(1, analytics.totalProducts)) * 300)}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Recent Activity */}
                    <section className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
                      <h2 className="text-base font-bold text-navy-900">Recent Store Activity</h2>
                      <ul className="mt-4 divide-y divide-slate-100 text-xs">
                        {analytics.recentActivity.length === 0 ? (
                          <li className="py-4 text-slate-500">No activity logged yet.</li>
                        ) : (
                          analytics.recentActivity.slice(0, 8).map((act) => (
                            <li key={act.id} className="flex items-start justify-between gap-3 py-2.5">
                              <div>
                                <p className="font-semibold text-navy-900">{act.summary}</p>
                                <p className="text-[11px] text-slate-400">
                                  {act.action} {act.actorEmail ? `• ${act.actorEmail}` : ''}
                                </p>
                              </div>
                              <span className="shrink-0 text-[10px] text-slate-400">
                                {new Date(act.createdAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                })}
                              </span>
                            </li>
                          ))
                        )}
                      </ul>
                    </section>
                  </div>
                </div>
              )}

              {/* PRODUCTS TAB */}
              {tab === 'products' && (
                <div className="space-y-6">
                  {/* Bulk Price Adjustment */}
                  <form
                    onSubmit={handleBulkPriceSubmit}
                    className="flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-200"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                      <Tag className="h-4 w-4 text-brass-600" />
                      Bulk Price Adjust:
                    </div>
                    <select
                      value={bulkCategory}
                      onChange={(e) => setBulkCategory(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                    >
                      <option value="">All Categories</option>
                      {categories.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={bulkMode}
                      onChange={(e) => setBulkMode(e.target.value as 'percent' | 'flat')}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                    >
                      <option value="percent">% Change (e.g. 10 or -10)</option>
                      <option value="flat">Flat ₹ Change (e.g. 100 or -100)</option>
                    </select>
                    <input
                      type="number"
                      value={bulkAmount}
                      onChange={(e) => setBulkAmount(e.target.value)}
                      placeholder={bulkMode === 'percent' ? '+10 or -15' : '+100 or -100'}
                      className="w-32 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <button type="submit" className="btn-secondary py-2 text-xs">
                      Apply Price Change
                    </button>
                  </form>

                  {/* Search & Category Filter */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="search"
                        value={prodSearch}
                        onChange={(e) => setProdSearch(e.target.value)}
                        placeholder="Search by jeans name, fit, or colour..."
                        className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-navy-900 focus:outline-none"
                      />
                    </div>
                    <select
                      value={prodCategoryFilter}
                      onChange={(e) => setProdCategoryFilter(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium"
                    >
                      <option value="">All 6 Categories</option>
                      {categories.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Products Table / Cards */}
                  <div className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-200">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                          <tr>
                            <th className="px-4 py-3">Jeans Style</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Price / MRP</th>
                            <th className="px-4 py-3">Stock</th>
                            <th className="px-4 py-3">Badges</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredProducts.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={p.images[0]}
                                    alt=""
                                    className="h-12 w-10 shrink-0 rounded-lg object-cover ring-1 ring-slate-200"
                                  />
                                  <div className="min-w-0">
                                    <p className="font-bold text-navy-900 line-clamp-1">{p.name}</p>
                                    <p className="text-[11px] text-slate-500">
                                      {p.colors.join(', ')}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 font-medium text-slate-700">
                                {CATEGORY_LABELS[p.category] || p.category}
                              </td>
                              <td className="px-4 py-3">
                                <span className="font-bold text-navy-900">{formatINR(p.price)}</span>
                                <span className="ml-1.5 text-slate-400 line-through">
                                  {formatINR(p.originalPrice)}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`rounded-full px-2 py-0.5 font-bold ${
                                    p.stock <= 0
                                      ? 'bg-rose-100 text-rose-700'
                                      : p.stock <= 5
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                  }`}
                                >
                                  {p.stock}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex flex-wrap gap-1">
                                  {(
                                    [
                                      ['featured', 'Featured'],
                                      ['bestSeller', 'Best'],
                                      ['newArrival', 'New'],
                                    ] as const
                                  ).map(([field, label]) => (
                                    <button
                                      key={field}
                                      type="button"
                                      onClick={() => handleToggleProductField(p, field)}
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                                        p[field]
                                          ? 'bg-navy-900 text-brass-400'
                                          : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                      }`}
                                    >
                                      {label}
                                    </button>
                                  ))}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleProductField(p, 'published')}
                                    title={p.published !== false ? 'Unpublish' : 'Publish'}
                                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                                  >
                                    {p.published !== false ? (
                                      <Eye className="h-3.5 w-3.5 text-emerald-600" />
                                    ) : (
                                      <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setModalProduct(p)}
                                    title="Edit product"
                                    className="rounded-lg border border-slate-200 p-1.5 text-navy-900 hover:bg-slate-100"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteProduct(p)}
                                    title="Delete product"
                                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* CATEGORIES TAB */}
              {tab === 'categories' && (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {categories.map((cat) => (
                    <div
                      key={cat.key}
                      className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-200"
                    >
                      <div className="relative h-44 bg-slate-100">
                        <img
                          src={cat.cardImage || cat.bannerImage}
                          alt={cat.label}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute right-3 top-3 rounded-full bg-navy-900/85 px-3 py-1 text-xs font-bold text-brass-400">
                          {cat.productCount ?? 0} products
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h2 className="font-serif text-lg font-bold text-navy-900">{cat.label}</h2>
                        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">
                          {cat.description}
                        </p>
                        <button
                          type="button"
                          onClick={() => openCategoryEdit(cat)}
                          className="btn-secondary mt-4 w-full py-2 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit Description &amp; Images
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* INVENTORY TAB */}
              {tab === 'inventory' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ['all', `All (${products.length})`],
                        ['low', `Low Stock ≤ 5 (${products.filter((p) => p.stock > 0 && p.stock <= 5).length})`],
                        ['out', `Out of Stock (${products.filter((p) => p.stock <= 0).length})`],
                      ] as const
                    ).map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setInventoryFilter(k)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                          inventoryFilter === k
                            ? 'bg-navy-900 text-white'
                            : 'bg-white text-slate-700 ring-1 ring-slate-200'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-200">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                          <tr>
                            <th className="px-4 py-3">Product</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Update Stock</th>
                            <th className="px-4 py-3 text-right">Quick Toggle</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {inventoryProducts.map((p) => {
                            const draft = stockDrafts[p.id] ?? String(p.stock);
                            return (
                              <tr key={p.id}>
                                <td className="px-4 py-3">
                                  <p className="font-bold text-navy-900">{p.name}</p>
                                  <p className="text-[11px] text-slate-500">
                                    {CATEGORY_LABELS[p.category]}
                                  </p>
                                </td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 font-bold ${
                                      p.stock <= 0
                                        ? 'bg-rose-100 text-rose-700'
                                        : p.stock <= 5
                                          ? 'bg-amber-100 text-amber-800'
                                          : 'bg-emerald-100 text-emerald-800'
                                    }`}
                                  >
                                    {p.stock <= 0
                                      ? 'Out of Stock'
                                      : p.stock <= 5
                                        ? `Low (${p.stock})`
                                        : `In Stock (${p.stock})`}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="number"
                                      min={0}
                                      value={draft}
                                      onChange={(e) =>
                                        setStockDrafts((prev) => ({
                                          ...prev,
                                          [p.id]: e.target.value,
                                        }))
                                      }
                                      className="w-20 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateStock(p.id, Number(draft))}
                                      className="rounded-lg bg-navy-900 px-3 py-1 text-xs font-bold text-white hover:bg-navy-800"
                                    >
                                      Save
                                    </button>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateStock(p.id, p.stock > 0 ? 0 : 20)}
                                    className="btn-secondary px-3 py-1 text-xs"
                                  >
                                    {p.stock > 0 ? 'Mark Out of Stock' : 'Restock (20)'}
                                  </button>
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

              {/* ORDERS TAB */}
              {tab === 'orders' && (
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-600 shadow-card">
                      No orders recorded yet.
                    </div>
                  ) : (
                    orders.map((order) => (
                      <div
                        key={order.orderId}
                        className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
                          <div>
                            <p className="text-sm font-bold text-navy-900">
                              Order #{order.orderId} • {formatINR(order.total)}
                            </p>
                            <p className="text-xs text-slate-500">
                              Customer: {order.shippingAddress?.fullName} ({order.shippingAddress?.phone}) •{' '}
                              {order.paymentMethod === 'STORE_PICKUP' ? 'Store Pickup' : 'Cash on Delivery'} (Payment: {order.paymentStatus})
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500">Status:</span>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                handleOrderStatusChange(order.orderId, e.target.value as OrderStatus)
                              }
                              className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-navy-900"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <div className="space-y-1 text-xs">
                            <p className="font-bold text-slate-500 uppercase text-[10px]">Items</p>
                            {order.items.map((it, idx) => (
                              <p key={idx} className="text-slate-700">
                                • {it.name} ({it.selectedColor || 'Default'}, Size {it.selectedSize || '32'}) × {it.quantity} — {formatINR(it.price * it.quantity)}
                              </p>
                            ))}
                          </div>
                          <div className="space-y-1 text-xs">
                            <p className="font-bold text-slate-500 uppercase text-[10px]">Delivery Address</p>
                            <p className="text-slate-700">
                              {order.shippingAddress?.street}, {order.shippingAddress?.city},{' '}
                              {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ENQUIRIES TAB */}
              {tab === 'enquiries' && (
                <div className="space-y-4">
                  {enquiries.length === 0 ? (
                    <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-600 shadow-card">
                      No customer or WhatsApp enquiries logged yet.
                    </div>
                  ) : (
                    enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-navy-900">{enq.name}</span>
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                                {enq.channel === 'whatsapp' ? 'WhatsApp' : 'Contact Form'}
                              </span>
                              <span className="text-xs text-slate-500">{enq.phone}</span>
                            </div>
                            {enq.productName && (
                              <p className="text-xs font-semibold text-brass-600">
                                Product: {enq.productName}{' '}
                                {[enq.color, enq.size ? `Size ${enq.size}` : '']
                                  .filter(Boolean)
                                  .join(' • ')}
                              </p>
                            )}
                            <p className="text-xs leading-relaxed text-slate-700">{enq.message}</p>
                            <p className="text-[11px] text-slate-400">
                              Received {new Date(enq.createdAt).toLocaleString('en-IN')}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={enq.status}
                              onChange={(e) =>
                                handleEnquiryUpdate(enq.id, e.target.value as EnquiryStatus)
                              }
                              className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-navy-900"
                            >
                              {ENQUIRY_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                openWhatsApp({
                                  message: `Hello ${enq.name}, following up from KGN GARMENTS regarding your enquiry: "${enq.productName || 'Jeans Collection'}"`,
                                })
                              }
                              className="rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1FB858]"
                            >
                              Reply WhatsApp
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* SETTINGS TAB */}
              {tab === 'settings' && (
                <div className="grid gap-8 lg:grid-cols-2">
                  <form
                    onSubmit={handleSaveSettings}
                    className="space-y-4 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200"
                  >
                    <h2 className="font-serif text-xl font-bold text-navy-900">
                      Storefront &amp; WhatsApp Settings
                    </h2>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">Shop Name</label>
                      <input
                        type="text"
                        value={settingsForm.shopName}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, shopName: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-700">
                          WhatsApp Display Number
                        </label>
                        <input
                          type="text"
                          value={settingsForm.whatsappDisplay}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, whatsappDisplay: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700">
                          WhatsApp International (for wa.me links)
                        </label>
                        <input
                          type="text"
                          value={settingsForm.whatsappInternational}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              whatsappInternational: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">Shop Address</label>
                      <input
                        type="text"
                        value={settingsForm.address}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, address: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Google Maps Destination Address
                      </label>
                      <input
                        type="text"
                        value={settingsForm.mapsAddress}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, mapsAddress: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Top Announcement Banner
                      </label>
                      <input
                        type="text"
                        value={settingsForm.announcement}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, announcement: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <button type="submit" disabled={savingSettings} className="btn-primary">
                      {savingSettings ? 'Saving...' : 'Save Store Settings'}
                    </button>
                  </form>

                  <form
                    onSubmit={handleChangePassword}
                    className="h-fit space-y-4 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200"
                  >
                    <h2 className="font-serif text-xl font-bold text-navy-900">
                      Admin Security Password
                    </h2>
                    <p className="text-xs text-slate-500">
                      Update your administrator password stored securely with bcrypt hashing.
                    </p>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        New Password (min 6 characters)
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <button type="submit" className="btn-secondary">
                      Update Password
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      {modalProduct !== undefined && (
        <ProductFormModal
          initial={modalProduct}
          onClose={() => setModalProduct(undefined)}
          onSaved={loadAll}
        />
      )}

      {/* Edit Category Modal */}
      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="font-serif text-xl font-bold text-navy-900">
                Edit {editingCat.label}
              </h2>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700">Description</label>
                <textarea
                  rows={3}
                  required
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Card Image URL</label>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-brass-600 hover:underline">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingCatImg ? 'Uploading...' : 'Upload File'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleCategoryImageUpload(e.target.files, 'card')}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={catCard}
                  onChange={(e) => setCatCard(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Banner Image URL</label>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-brass-600 hover:underline">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingCatImg ? 'Uploading...' : 'Upload File'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleCategoryImageUpload(e.target.files, 'banner')}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={catBanner}
                  onChange={(e) => setCatBanner(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingCat(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={uploadingCatImg} className="btn-primary">
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  tone = 'navy',
}: {
  label: string;
  value: number;
  sub: string;
  tone?: 'navy' | 'emerald' | 'amber';
}) {
  const accent =
    tone === 'emerald'
      ? 'text-emerald-700'
      : tone === 'amber'
        ? 'text-brass-600'
        : 'text-navy-900';

  return (
    <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className={`mt-2 text-3xl font-black ${accent}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-500">{sub}</p>
    </div>
  );
}
