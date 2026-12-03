import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import ProductImage from '@/components/common/ProductImage';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAsync } from '@/hooks/useAsync';
import { getProductsByIds } from '@/services/productService';
import type { Product } from '@/types';
import { formatINR, getDiscountPercent } from '@/utils/format';

export default function Wishlist() {
  const { productIds, remove } = useWishlist();
  const { addItem } = useCart();
  const idsKey = productIds.join(',');

  const saved = useAsync(() => getProductsByIds(productIds), [idsKey]);

  if (saved.loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    );
  }

  const products = saved.data ?? [];

  if (products.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center shadow-card ring-1 ring-slate-200/80">
        <Heart className="mx-auto h-12 w-12 text-slate-400" />
        <h1 className="mt-4 font-serif text-2xl font-bold text-navy-900">Your wishlist is empty</h1>
        <p className="mt-2 text-sm text-slate-600">
          Tap the heart on any pair of jeans to save it here.
        </p>
        <Link to="/products" className="btn-primary mt-6">
          Browse Jeans Collection
        </Link>
      </div>
    );
  }

  const moveToCart = (product: Product) => {
    if (
      addItem(product, 1, {
        size: product.sizes?.[0] || '32',
        color: product.colors?.[0] || 'Classic Blue',
      }) === 'added'
    ) {
      remove(product.id);
      toast.success(`Moved to shopping bag: ${product.name}`);
    } else {
      toast.error('This pair is out of stock or already at its limit in your bag.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <h1 className="font-serif text-2xl font-bold text-navy-900">Saved Jeans</h1>
        <span className="text-sm text-slate-600">
          {products.length} {products.length === 1 ? 'pair' : 'pairs'}
        </span>
      </div>

      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => {
          const discount = getDiscountPercent(product);
          const unavailable = product.stock <= 0;
          return (
            <li
              key={product.id}
              className="flex flex-col rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <Link
                to={`/products/${product.id}`}
                className="block aspect-[4/5] overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200"
              >
                <ProductImage src={product.images[0]} alt={product.name} className="h-full w-full" />
              </Link>
              <div className="mt-4 flex-1 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-brass-600">
                  {product.fit}
                </p>
                <Link
                  to={`/products/${product.id}`}
                  className="line-clamp-2 text-sm font-bold text-navy-900 hover:text-brass-600"
                >
                  {product.name}
                </Link>
                <p className="pt-1 text-base font-bold text-navy-900">
                  {formatINR(product.price)}
                  {discount > 0 && (
                    <span className="ml-2 text-xs font-semibold text-emerald-700">-{discount}%</span>
                  )}
                </p>
                <p className={`text-xs font-medium ${unavailable ? 'text-rose-700' : 'text-emerald-700'}`}>
                  {unavailable ? 'Currently out of stock' : 'In stock'}
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => moveToCart(product)}
                  disabled={unavailable}
                  className="btn-primary flex-1 text-xs"
                >
                  <ShoppingBag className="h-4 w-4 text-brass-400" />
                  Move to Bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    remove(product.id);
                    toast.success('Removed from wishlist');
                  }}
                  aria-label={`Remove ${product.name} from wishlist`}
                  className="flex h-10 w-10 flex-none items-center justify-center rounded-full border border-slate-300 text-slate-600 transition hover:border-rose-300 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
