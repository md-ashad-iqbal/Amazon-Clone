import { useState, FormEvent, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setSubmitting(true);
    const user = await login(email, password);
    setSubmitting(false);

    if (user) {
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        toast.error('This account does not have Admin permissions.');
      }
    }
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="mb-6 text-center">
        <Link to="/" className="inline-flex">
          <BrandLogo variant="dark" />
        </Link>
      </div>

      <div className="rounded-3xl bg-white p-8 shadow-lift ring-1 ring-slate-200">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-900 text-brass-400">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-serif text-2xl font-bold text-navy-900">Admin Portal</h1>
            <p className="text-xs text-slate-500">KGN GARMENTS Store Management</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700" htmlFor="admin-email">
              Admin Email
            </label>
            <div className="relative mt-1">
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm focus:border-navy-900 focus:outline-none"
              />
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700" htmlFor="admin-password">
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-10 text-sm focus:border-navy-900 focus:outline-none"
              />
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Authenticating...' : 'Sign In to Admin Dashboard'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link to="/" className="text-xs font-semibold text-slate-500 hover:text-navy-900 hover:underline">
            Return to KGN GARMENTS Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
