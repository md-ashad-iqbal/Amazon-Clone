import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Heart, HelpCircle, LogOut, MapPin, Package, ShieldCheck, User, UserCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Account() {
  const { user, isAuthenticated, isAdmin, logout, updateProfile } = useAuth();
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  if (!isAuthenticated || !user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <User className="mx-auto h-12 w-12 text-slate-400" />
        <h1 className="mt-4 font-serif text-2xl font-bold text-navy-900">Your Account</h1>
        <p className="mt-2 text-sm text-slate-600">Please sign in to access your profile and orders.</p>
        <Link to="/login?redirect=/account" className="btn-primary mt-6 w-full">
          Sign In
        </Link>
      </div>
    );
  }

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const success = await updateProfile(name);
    setSaving(false);
    if (success) setEditingName(false);
  };

  const TILES = [
    ...(isAdmin
      ? [
          {
            title: 'Admin Dashboard',
            description: 'Manage jeans inventory, prices, categories, images, orders, and enquiries',
            icon: ShieldCheck,
            href: '/admin',
          },
        ]
      : []),
    {
      title: 'Your Orders',
      description: 'Track order status, view selected fits & sizes, or cancel processing orders',
      icon: Package,
      href: '/orders',
    },
    {
      title: 'Saved Addresses',
      description: 'Edit, remove or set default delivery addresses for checkout',
      icon: MapPin,
      href: '/addresses',
    },
    {
      title: 'Your Wishlist',
      description: 'View saved jeans styles and move them into your shopping bag',
      icon: Heart,
      href: '/wishlist',
    },
    {
      title: 'Contact & Store Location',
      description: 'Reach KGN GARMENTS on WhatsApp or get directions to Batla House, Okhla',
      icon: HelpCircle,
      href: '/support',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-navy-900">Your Account</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your KGN GARMENTS profile, orders, and delivery addresses
        </p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-navy-900 text-2xl font-bold text-brass-400">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              {editingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-bold text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
                  <button type="submit" disabled={saving} className="btn-primary px-3 py-1.5 text-xs">
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingName(false);
                      setName(user.name);
                    }}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-navy-900">{user.name}</h2>
                  <button
                    type="button"
                    onClick={() => setEditingName(true)}
                    className="text-xs font-semibold text-brass-600 hover:underline"
                  >
                    Edit
                  </button>
                </div>
              )}
              <p className="text-xs text-slate-500">{user.email}</p>
              <div className="mt-1 flex items-center gap-2">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  {user.role}
                </span>
                <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                  <UserCheck className="h-3.5 w-3.5" />
                  Active Account
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {TILES.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link
              key={tile.title}
              to={tile.href}
              className="flex items-start gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-denim-100 text-navy-900">
                <Icon className="h-6 w-6 text-brass-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-navy-900">{tile.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{tile.description}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
