import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import ProductImage from '@/components/common/ProductImage';
import Rating from '@/components/common/Rating';
import WishlistButton from '@/components/product/WishlistButton';
import { COLOR_SWATCH_MAP } from '@/data/categories';
import { useAddToCart } from '@/hooks/useAddToCart';
import type { Product } from '@/types';
import { formatINR, getDiscountPercent } from '@/utils/format';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addToCart = useAddToCart();
  const discount = getDiscountPercent(product);
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const secondaryImage = product.images[1];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative">
        <Link
          to={`/products/${product.id}`}
          className="relative block aspect-[4/5] overflow-hidden bg-slate-100"
        >
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full transition duration-500 group-hover:scale-105"
          />
          {secondaryImage && (
            <ProductImage
              src={secondaryImage}
              alt=""
              className="absolute inset-0 h-full w-full opacity-0 transition duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="absolute right-3 top-3 z-10">
          <WishlistButton product={product} />
        </div>

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount >= 20 && (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              -{discount}% Off
            </span>
          )}
          {product.newArrival && (
            <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[11px] font-semibold text-brass-400 shadow-sm">
              New
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brass-600">
            {product.fit}
          </p>
          <div className="flex items-center gap-1" aria-label="Available colours">
            {product.colors.slice(0, 4).map((color) => (
              <span
                key={color}
                title={color}
                className="h-3 w-3 rounded-full border border-slate-300"
                style={{ backgroundColor: COLOR_SWATCH_MAP[color] || '#3B6BA5' }}
              />
            ))}
          </div>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-navy-900 hover:text-brass-600"
        >
          {product.name}
        </Link>

        <Rating value={product.rating} count={product.reviewCount} />

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-0.5">
          <span className="text-lg font-bold text-navy-900">{formatINR(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className="text-xs text-slate-400 line-through">
              {formatINR(product.originalPrice)}
            </span>
          )}
          {discount > 0 && (
            <span className="text-xs font-semibold text-emerald-700">Save {discount}%</span>
          )}
        </div>

        <p className="text-[11px] text-slate-500">
          Sizes: {product.sizes.slice(0, 5).join(', ')}
        </p>

        {outOfStock ? (
          <p className="text-xs font-semibold text-rose-600">Out of stock</p>
        ) : lowStock ? (
          <p className="text-xs font-semibold text-amber-700">Only {product.stock} left in stock</p>
        ) : null}

        <button
          type="button"
          onClick={() =>
            addToCart(product, 1, {
              size: product.sizes[0] || '32',
              color: product.colors[0] || 'Classic Blue',
            })
          }
          disabled={outOfStock}
          className="btn-primary mt-auto w-full py-2 text-xs"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-brass-400" />
          {outOfStock ? 'Out of stock' : 'Add to Bag'}
        </button>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex h-full animate-pulse flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="aspect-[4/5] bg-slate-100" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded bg-slate-200" />
        <div className="h-4 w-5/6 rounded bg-slate-200" />
        <div className="h-4 w-1/2 rounded bg-slate-200" />
        <div className="mt-auto h-9 w-full rounded-full bg-slate-200" />
      </div>
    </div>
  );
}
