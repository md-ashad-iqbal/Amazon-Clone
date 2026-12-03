import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingBag,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import BrandLogo from '@/components/common/BrandLogo';
import SearchBar from '@/components/layout/SearchBar';
import CategoryNav from '@/components/layout/CategoryNav';

export default function Header() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { productIds } = useWishlist();
  const { settings, openWhatsApp } = useStoreSettings();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = () => {
    setAccountMenuOpen(false);
    logout();
    navigate('/');
  };

  const firstName = user?.name ? user.name.split(' ')[0] : 'Account';

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Top Store Strip */}
      <div className="bg-navy-900 px-4 py-1.5 text-[11px] text-slate-200">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
          <p className="truncate font-medium">
            <span className="font-semibold text-brass-400">{settings.shopName}:</span>{' '}
            {settings.announcement}
          </p>
          <div className="hidden shrink-0 items-center gap-4 sm:flex">
            <button
              type="button"
              onClick={() =>
                openWhatsApp({
                  message: 'Hello KGN GARMENTS, I have an enquiry about your jeans collection.',
                })
              }
              className="flex items-center gap-1 font-semibold text-[#4ADE80] hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp {settings.whatsappDisplay}
            </button>
            <Link to="/support#store-map" className="flex items-center gap-1 hover:text-brass-400">
              <MapPin className="h-3.5 w-3.5 text-brass-400" />
              Okhla, New Delhi
            </Link>
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-3 gap-y-2.5 px-3 py-3 md:flex-nowrap md:px-6">
          <Link to="/" className="shrink-0 focus:outline-none">
            <BrandLogo variant="dark" />
          </Link>

          <div className="order-3 w-full md:order-none md:mx-4 md:flex-1">
            <SearchBar />
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {/* Contact Us */}
            <Link
              to="/support"
              className="hidden rounded-full px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-navy-900 xl:inline-flex"
            >
              Contact Us
            </Link>

            {/* Admin Shortcut */}
            <Link
              to={isAdmin ? '/admin' : '/admin/login'}
              className="hidden items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-navy-900 hover:bg-slate-50 lg:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-brass-600" />
              {isAdmin ? 'Admin Panel' : 'Admin'}
            </Link>

            {/* Account Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
                aria-expanded={accountMenuOpen}
              >
                <User className="h-4 w-4 text-navy-900" />
                <span className="hidden sm:inline">{isAuthenticated ? firstName : 'Sign in'}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-lift">
                  {!isAuthenticated ? (
                    <div className="border-b border-slate-100 pb-3 text-center">
                      <Link
                        to="/login"
                        onClick={() => setAccountMenuOpen(false)}
                        className="btn-primary w-full py-2 text-xs"
                      >
                        Customer Sign In
                      </Link>
                      <p className="mt-2 text-xs text-slate-500">
                        New shopper?{' '}
                        <Link
                          to="/register"
                          onClick={() => setAccountMenuOpen(false)}
                          className="font-semibold text-navy-900 hover:underline"
                        >
                          Create account
                        </Link>
                      </p>
                    </div>
                  ) : (
                    <div className="border-b border-slate-100 pb-3">
                      <p className="text-[11px] uppercase tracking-wider text-slate-400">Signed in as</p>
                      <p className="truncate text-sm font-bold text-slate-900">{user?.name}</p>
                      <p className="truncate text-xs text-slate-500">{user?.email}</p>
                    </div>
                  )}

                  <ul className="mt-2 space-y-1 text-sm">
                    {isAdmin && (
                      <li>
                        <Link
                          to="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg bg-brass-100/70 px-2.5 py-2 font-semibold text-navy-900 hover:bg-brass-100"
                        >
                          <ShieldCheck className="h-4 w-4 text-brass-600" />
                          Admin Dashboard
                        </Link>
                      </li>
                    )}
                    <li>
                      <Link
                        to="/account"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-slate-700 hover:bg-slate-100"
                      >
                        <User className="h-4 w-4 text-slate-400" />
                        My Account
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-slate-700 hover:bg-slate-100"
                      >
                        <Package className="h-4 w-4 text-slate-400" />
                        My Orders
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/addresses"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-slate-700 hover:bg-slate-100"
                      >
                        <MapPin className="h-4 w-4 text-slate-400" />
                        Saved Addresses
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/wishlist"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-slate-700 hover:bg-slate-100"
                      >
                        <Heart className="h-4 w-4 text-slate-400" />
                        Wishlist ({productIds.length})
                      </Link>
                    </li>
                    {!isAdmin && (
                      <li>
                        <Link
                          to="/admin/login"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-slate-700 hover:bg-slate-100"
                        >
                          <ShieldCheck className="h-4 w-4 text-brass-600" />
                          Store Owner Login
                        </Link>
                      </li>
                    )}
                  </ul>

                  {isAuthenticated && (
                    <div className="mt-2 border-t border-slate-100 pt-2">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist Icon */}
            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${productIds.length} items`}
              className="relative rounded-full p-2 text-slate-700 transition hover:bg-slate-100 hover:text-navy-900"
            >
              <Heart className="h-5 w-5" />
              {productIds.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brass-500 px-1 text-[10px] font-bold text-white">
                  {productIds.length}
                </span>
              )}
            </Link>

            {/* Shopping Bag */}
            <Link
              to="/cart"
              aria-label={`Shopping bag, ${itemCount} items`}
              className="relative flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-navy-800"
            >
              <ShoppingBag className="h-4 w-4 text-brass-400" />
              <span className="hidden sm:inline">Bag</span>
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-brass-500 px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Secondary Fit Categories Nav */}
      <CategoryNav />
    </header>
  );
}
