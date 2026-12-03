import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductImage from '@/components/common/ProductImage';
import { CATEGORIES as FALLBACK_CATEGORIES } from '@/data/categories';
import { useAsync } from '@/hooks/useAsync';
import { getCategories } from '@/services/productService';

export default function CategoryTiles() {
  const { data } = useAsync(() => getCategories(), []);
  const categories = data && data.length > 0 ? data : FALLBACK_CATEGORIES;

  return (
    <section aria-labelledby="shop-by-fit" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brass-600">
            Six Signature Silhouettes
          </p>
          <h2 id="shop-by-fit" className="section-title mt-1">
            Shop by Jeans Fit
          </h2>
        </div>
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-brass-600"
        >
          View all denim
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <li key={category.key}>
            <Link
              to={`/category/${category.key}`}
              className="group relative flex h-72 flex-col justify-end overflow-hidden rounded-2xl bg-navy-900 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <ProductImage
                src={category.cardImage || category.bannerImage}
                alt={category.label}
                className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-900/95 via-navy-900/45 to-transparent" />
              <div className="relative z-10 p-5 text-white">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-xl font-bold">{category.label}</h3>
                  {category.productCount !== undefined && (
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-brass-400 backdrop-blur">
                      {category.productCount} styles
                    </span>
                  )}
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-200">
                  {category.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brass-400 group-hover:underline">
                  Explore {category.label}
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
