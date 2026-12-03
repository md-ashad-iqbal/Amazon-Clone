import { useState, FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';
import { useAuth } from '@/context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setSubmitting(true);
    const loggedInUser = await login(email, password);
    setSubmitting(false);

    if (loggedInUser) {
      if (loggedInUser.role === 'admin' && redirect === '/') {
        navigate('/admin');
      } else {
        navigate(redirect);
      }
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="mb-6 text-center">
        <Link to="/" className="inline-flex">
          <BrandLogo variant="dark" />
        </Link>
      </div>

      <div className="rounded-2xl bg-white p-8 shadow-card ring-1 ring-slate-200">
        <h1 className="font-serif text-2xl font-bold text-navy-900">Sign in</h1>
        <p className="mt-1 text-sm text-slate-600">Access your KGN GARMENTS account and orders</p>

        <div className="mt-4 rounded-xl bg-denim-100 p-3.5 ring-1 ring-slate-200">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-navy-900">Customer Demo Account</p>
              <p className="text-xs text-slate-600">demo@kgngarments.in / demo12345</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('demo@kgngarments.in');
                setPassword('demo12345');
              }}
              className="rounded-full bg-navy-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-navy-800"
            >
              Fill Demo
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700" htmlFor="email">
              Email address
            </label>
            <div className="relative mt-1">
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm focus:border-navy-900 focus:outline-none"
              />
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700" htmlFor="password">
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-10 text-sm focus:border-navy-900 focus:outline-none"
              />
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-4 text-center">
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brass-600 hover:underline"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Store Owner? Sign in to Admin Dashboard
          </Link>
        </div>
      </div>

      <div className="mt-6 text-center">
        <Link
          to={`/register${redirect !== '/' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
          className="btn-secondary w-full"
        >
          Create a KGN GARMENTS Account
        </Link>
      </div>
    </div>
  );
}
