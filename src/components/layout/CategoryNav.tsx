import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, MapPin, Menu, MessageCircle, ShieldCheck, Sparkles, User, X } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { useAuth } from '@/context/AuthContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';

export default function CategoryNav() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { openWhatsApp } = useStoreSettings();
  const { pathname, search } = useLocation();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setDrawerOpen(false);
    }
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [drawerOpen]);

  const isCategoryActive = (key: string) =>
    pathname === `/category/${key}` || (pathname === '/products' && search.includes(`category=${key}`));

  return (
    <>
      <nav aria-label="Denim Fits Navigation" className="border-b border-slate-200 bg-[#F4F1EC] text-slate-800">
        <div className="scrollbar-hide mx-auto flex max-w-[1400px] items-center gap-1.5 overflow-x-auto px-3 py-1.5 md:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-navy-800"
          >
            <Menu className="h-3.5 w-3.5" />
            <span>Menu</span>
          </button>

          <Link
            to="/products"
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              pathname === '/products' && !search.includes('category=') && !search.includes('new=')
                ? 'bg-white text-navy-900 shadow-sm ring-1 ring-slate-200'
                : 'text-slate-700 hover:bg-white/70 hover:text-navy-900'
            }`}
          >
            All Jeans
          </Link>

          {CATEGORIES.map((category) => (
            <Link
              key={category.key}
              to={`/category/${category.key}`}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                isCategoryActive(category.key)
                  ? 'bg-white text-navy-900 shadow-sm ring-1 ring-brass-400'
                  : 'text-slate-700 hover:bg-white/70 hover:text-navy-900'
              }`}
            >
              {category.label}
            </Link>
          ))}

          <Link
            to="/products?new=1"
            className="flex whitespace-nowrap items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-brass-600 transition hover:bg-white/70"
          >
            <Sparkles className="h-3.5 w-3.5" />
            New Arrivals
          </Link>

          <Link
            to="/support#store-map"
            className="hidden whitespace-nowrap items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white/70 lg:flex"
          >
            <MapPin className="h-3.5 w-3.5 text-brass-600" />
            Visit Store
          </Link>
        </div>
      </nav>

      {/* Mobile & Quick Menu Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-navy-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />

          <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between bg-navy-900 px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brass-500 text-white">
                  <User className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-brass-400">KGN GARMENTS</p>
                  <p className="text-sm font-bold">
                    {isAuthenticated && user ? `Hello, ${user.name.split(' ')[0]}` : 'Welcome, Guest'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full p-1.5 text-slate-300 hover:bg-navy-800 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              <div className="border-b border-slate-200 pb-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Shop by Jeans Fit
                </h3>
                <ul className="mt-2 space-y-1">
                  {CATEGORIES.map((category) => (
                    <li key={category.key}>
                      <Link
                        to={`/category/${category.key}`}
                        onClick={() => setDrawerOpen(false)}
                        className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
                      >
                        <span>{category.label}</span>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-b border-slate-200 py-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Curated Collections
                </h3>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>
                    <Link
                      to="/products?new=1"
                      onClick={() => setDrawerOpen(false)}
                      className="block rounded-lg px-2.5 py-2 font-medium text-slate-800 hover:bg-slate-100"
                    >
                      New Arrivals
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/products?bestseller=1"
                      onClick={() => setDrawerOpen(false)}
                      className="block rounded-lg px-2.5 py-2 font-medium text-slate-800 hover:bg-slate-100"
                    >
                      Best Sellers
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/products?trending=1"
                      onClick={() => setDrawerOpen(false)}
                      className="block rounded-lg px-2.5 py-2 font-medium text-slate-800 hover:bg-slate-100"
                    >
                      Trending Jeans
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/products?deals=1"
                      onClick={() => setDrawerOpen(false)}
                      className="block rounded-lg px-2.5 py-2 font-medium text-rose-700 hover:bg-rose-50"
                    >
                      Special Offers (25%+ Off)
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="py-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Store &amp; Account
                </h3>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>
                    <Link
                      to="/support"
                      onClick={() => setDrawerOpen(false)}
                      className="block rounded-lg px-2.5 py-2 font-medium text-slate-800 hover:bg-slate-100"
                    >
                      Contact &amp; Store Location
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/account"
                      onClick={() => setDrawerOpen(false)}
                      className="block rounded-lg px-2.5 py-2 font-medium text-slate-800 hover:bg-slate-100"
                    >
                      My Account &amp; Orders
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={isAdmin ? '/admin' : '/admin/login'}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 font-semibold text-navy-900 hover:bg-slate-100"
                    >
                      <ShieldCheck className="h-4 w-4 text-brass-600" />
                      {isAdmin ? 'Admin Dashboard' : 'Admin Login'}
                    </Link>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    openWhatsApp({
                      message: 'Hello KGN GARMENTS, I would like assistance choosing a pair of jeans.',
                    });
                  }}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#1FB858]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
