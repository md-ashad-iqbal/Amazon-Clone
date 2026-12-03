import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, PackageSearch } from 'lucide-react';
import ProductBuyBox from '@/components/product/ProductBuyBox';
import ProductCarousel from '@/components/product/ProductCarousel';
import ProductGallery from '@/components/product/ProductGallery';
import FrequentlyBought from '@/components/product/FrequentlyBought';
import ProductReviews from '@/components/product/ProductReviews';
import Rating from '@/components/common/Rating';
import { CATEGORY_LABELS } from '@/data/categories';
import { useAsync } from '@/hooks/useAsync';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { getProductById, getRelatedProducts } from '@/services/productService';

export default function ProductDetails() {
  const { productId = '' } = useParams();
  const { recordView } = useRecentlyViewed();

  const product = useAsync(() => getProductById(productId), [productId]);
  const current = product.data;

  const related = useAsync(
    () => (current ? getRelatedProducts(current, 8) : Promise.resolve([])),
    [current?.id],
  );

  useEffect(() => {
    if (current) recordView(current.id);
  }, [current, recordView]);

  if (product.loading) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_390px]" aria-busy="true">
        <div className="aspect-[4/5] animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-[520px] animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (product.error || !current) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center shadow-card ring-1 ring-slate-200/70">
        <PackageSearch className="mx-auto h-10 w-10 text-slate-400" />
        <h1 className="mt-4 font-serif text-xl font-bold text-navy-900">We could not find those jeans</h1>
        <p className="mt-2 text-sm text-slate-600">
          This listing may have been unpublished or removed by the store owner.
        </p>
        <Link to="/products" className="btn-primary mt-6">
          Browse All Jeans
        </Link>
      </div>
    );
  }

  const specEntries = Object.entries(current.specs || {});
  const categoryLabel = CATEGORY_LABELS[current.category] || current.fit;

  return (
    <div className="space-y-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link to="/" className="hover:text-navy-900 hover:underline">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/category/${current.category}`} className="hover:text-navy-900 hover:underline">
          {categoryLabel}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-bold text-navy-900">{current.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_390px]">
        <div className="space-y-8">
          <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/80 sm:p-6">
            <ProductGallery images={current.images} name={current.name} />
          </div>

          <section className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/80">
            <h2 className="section-title text-xl">Denim Details &amp; Fabric</h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-700">{current.description}</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Fabric</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">{current.fabric}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Silhouette / Fit</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">{current.fit}</p>
              </div>
            </div>

            {specEntries.length > 0 && (
              <dl className="mt-6 divide-y divide-slate-200 overflow-hidden rounded-xl ring-1 ring-slate-200">
                {specEntries.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-2 gap-4 bg-white px-4 py-3 text-sm even:bg-slate-50">
                    <dt className="font-medium text-slate-600">{label}</dt>
                    <dd className="text-navy-900 font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          <ProductReviews product={current} />
        </div>

        <div className="space-y-5 lg:sticky lg:top-36 lg:self-start">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-brass-100 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brass-600">
                {categoryLabel}
              </span>
              <span className="text-xs font-semibold text-slate-500">{current.brand}</span>
            </div>
            <h1 className="mt-2 font-serif text-2xl font-bold leading-tight text-navy-900 md:text-3xl">
              {current.name}
            </h1>
            <div className="mt-3">
              <Rating value={current.rating} count={current.reviewCount} />
            </div>
          </div>
          <ProductBuyBox product={current} />
        </div>
      </div>

      <FrequentlyBought product={current} />

      <ProductCarousel
        title={`More ${categoryLabel}`}
        subtitle="Explore other washes in this exact fit"
        products={related.data}
        seeAllHref={`/category/${current.category}`}
      />
    </div>
  );
}
