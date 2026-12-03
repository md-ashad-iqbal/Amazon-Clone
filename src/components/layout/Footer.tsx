import { Link } from 'react-router-dom';
import { ArrowUp, ExternalLink, Mail, MapPin, MessageCircle, Navigation, Phone, ShieldCheck } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { getGoogleMapsDirectionsUrl } from '@/config/business';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import BrandLogo from '@/components/common/BrandLogo';

export default function Footer() {
  const { settings, openWhatsApp } = useStoreSettings();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-16 bg-navy-900 text-slate-300">
      <button
        type="button"
        onClick={scrollToTop}
        className="flex w-full items-center justify-center gap-2 border-b border-navy-700 bg-navy-800 py-3 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:bg-navy-700"
      >
        <ArrowUp className="h-3.5 w-3.5 text-brass-400" />
        Back to top
      </button>

      <div className="mx-auto max-w-[1400px] px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/">
              <BrandLogo variant="light" />
            </Link>
            <p className="text-sm leading-relaxed text-slate-300">
              {settings.shopName} crafts contemporary jeans tailored for everyday comfort—spanning Wide Leg, Bootcut, Straight Fit, Relaxed Fit, Baggy, and Slim Fit denim.
            </p>
            <button
              type="button"
              onClick={() =>
                openWhatsApp({
                  message: 'Hello KGN GARMENTS, I would like to connect with your store team.',
                })
              }
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1FB858]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp {settings.whatsappDisplay}
            </button>
          </div>

          {/* 6 Jeans Categories */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-brass-400">
              Jeans Categories
            </h3>
            <ul className="space-y-2 text-sm">
              {CATEGORIES.map((category) => (
                <li key={category.key}>
                  <Link
                    to={`/category/${category.key}`}
                    className="text-slate-300 transition hover:text-white hover:underline"
                  >
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care & Account */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-brass-400">
              Customer Care
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/products" className="text-slate-300 hover:text-white hover:underline">
                  All Denim Collection
                </Link>
              </li>
              <li>
                <Link to="/support" className="text-slate-300 hover:text-white hover:underline">
                  Contact Us &amp; Store Enquiry
                </Link>
              </li>
              <li>
                <Link to="/orders" className="text-slate-300 hover:text-white hover:underline">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/support#shipping" className="text-slate-300 hover:text-white hover:underline">
                  Delivery &amp; Exchange Info
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-brass-400 hover:text-brass-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Confirmed Store Location */}
          <div className="space-y-3">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-brass-400">
              Visit Our Store
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass-400" />
              <p>{settings.address}</p>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-slate-300">
              <Phone className="h-4 w-4 shrink-0 text-brass-400" />
              <span>{settings.whatsappDisplay}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-slate-300">
              <Mail className="h-4 w-4 shrink-0 text-brass-400" />
              <span>{settings.email}</span>
            </div>
            <div className="pt-1 flex flex-wrap gap-2">
              <a
                href={getGoogleMapsDirectionsUrl(settings.mapsAddress)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-brass-400/50 bg-navy-800 px-3.5 py-1.5 text-xs font-semibold text-brass-400 transition hover:bg-brass-500 hover:text-white"
              >
                <Navigation className="h-3.5 w-3.5" />
                Get Directions
                <ExternalLink className="h-3 w-3" />
              </a>
              <Link
                to="/support#store-map"
                className="inline-flex items-center rounded-full border border-slate-600 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-white hover:text-white"
              >
                View Map
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-navy-700 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.shopName}. All rights reserved.</p>
          <p>Muradi Road, Batla House, Okhla, New Delhi 110025 • Sample catalogue prices &amp; stock editable via Admin.</p>
        </div>
      </div>
    </footer>
  );
}
