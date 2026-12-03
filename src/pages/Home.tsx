import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Navigation, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import HeroCarousel from '@/components/home/HeroCarousel';
import CategoryTiles from '@/components/home/CategoryTiles';
import ProductCarouselSection from '@/components/home/ProductCarouselSection';
import { getGoogleMapsDirectionsUrl, getGoogleMapsEmbedUrl } from '@/config/business';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { getProductsByIds, listProducts } from '@/services/productService';

const byList = (query: Parameters<typeof listProducts>[0]) => () =>
  listProducts({ pageSize: 12, ...query }).then((result) => result.items);

export default function Home() {
  const { productIds } = useRecentlyViewed();
  const { settings, openWhatsApp } = useStoreSettings();

  return (
    <div className="flex flex-col gap-10">
      {/* Hero Banner */}
      <HeroCarousel />

      {/* Brand Pillars Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-200/70">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-denim-100 text-navy-900">
            <Sparkles className="h-5 w-5 text-brass-600" />
          </span>
          <div>
            <p className="text-sm font-bold text-navy-900">6 Curated Jeans Fits</p>
            <p className="text-xs text-slate-600">Wide Leg, Bootcut, Straight, Relaxed, Baggy &amp; Slim</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-200/70">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-denim-100 text-navy-900">
            <Truck className="h-5 w-5 text-brass-600" />
          </span>
          <div>
            <p className="text-sm font-bold text-navy-900">Pan-India &amp; Okhla Store Pickup</p>
            <p className="text-xs text-slate-600">Free delivery on orders ₹{settings.freeDeliveryThreshold}+</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-200/70">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-denim-100 text-navy-900">
            <ShieldCheck className="h-5 w-5 text-brass-600" />
          </span>
          <div>
            <p className="text-sm font-bold text-navy-900">Direct WhatsApp Styling Help</p>
            <p className="text-xs text-slate-600">Instant size &amp; colour guidance on {settings.whatsappDisplay}</p>
          </div>
        </div>
      </section>

      {/* Six Jeans Category Cards */}
      <CategoryTiles />

      {/* Featured Products */}
      <ProductCarouselSection
        title="Featured Denim"
        subtitle="Handpicked silhouettes across our signature washes"
        seeAllHref="/products?featured=1"
        load={byList({ featured: true, sort: 'featured' })}
        deps={[]}
      />

      {/* New Arrivals */}
      <ProductCarouselSection
        title="New Arrivals"
        subtitle="Fresh seasonal washes just landed at KGN GARMENTS"
        seeAllHref="/products?new=1&sort=newest"
        load={byList({ newArrival: true, sort: 'newest' })}
        deps={[]}
      />

      {/* Best Sellers */}
      <ProductCarouselSection
        title="Best Sellers"
        subtitle="Customer-favourite fits crafted for everyday comfort"
        seeAllHref="/products?bestseller=1&sort=bestseller"
        load={byList({ bestSeller: true, sort: 'bestseller' })}
        deps={[]}
      />

      {/* Trending Jeans */}
      <ProductCarouselSection
        title="Trending Jeans"
        subtitle="Most-requested relaxed, baggy, and vintage-wash styles"
        seeAllHref="/products?trending=1"
        load={byList({ trending: true, sort: 'rating' })}
        deps={[]}
      />

      {/* Storefront Location & Google Maps Section */}
      <section className="overflow-hidden rounded-3xl bg-navy-900 text-white shadow-lift">
        <div className="grid lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-10 md:p-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brass-400">
              Visit Our Flagship Store
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold leading-tight">
              Try Your Fit In Person at {settings.shopName}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Experience our complete denim range first-hand—compare washes, check fabric weights, and get tailored sizing advice in Okhla, New Delhi.
            </p>

            <div className="mt-5 flex items-start gap-2.5 text-sm text-slate-200">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brass-400" />
              <span>{settings.mapsAddress}</span>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={getGoogleMapsDirectionsUrl(settings.mapsAddress)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-accent"
              >
                <Navigation className="h-4 w-4" />
                Get Directions
              </a>
              <button
                type="button"
                onClick={() =>
                  openWhatsApp({
                    message:
                      'Hello KGN GARMENTS, I would like to visit your Batla House, Okhla store and check jeans availability.',
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1FB858]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Store
              </button>
              <Link
                to="/support"
                className="inline-flex items-center rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>

          <div className="min-h-[280px] bg-navy-800 lg:min-h-[360px]">
            <iframe
              title="KGN GARMENTS Store Location Map"
              src={getGoogleMapsEmbedUrl(settings.mapsAddress)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[280px] w-full border-0 lg:min-h-[360px]"
            />
          </div>
        </div>
      </section>

      {/* Recently Viewed Products */}
      <ProductCarouselSection
        title="Recently Viewed Jeans"
        subtitle="Pick up where you left off"
        load={() => getProductsByIds(productIds)}
        deps={[productIds.join(',')]}
        hideIfEmpty
      />
    </div>
  );
}
