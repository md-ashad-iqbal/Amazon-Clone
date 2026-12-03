import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import ProductImage from '@/components/common/ProductImage';
import { useCart } from '@/context/CartContext';
import { useAsync } from '@/hooks/useAsync';
import { getRelatedProducts } from '@/services/productService';
import type { Product } from '@/types';
import { formatINR } from '@/utils/format';

interface FrequentlyBoughtProps {
  product: Product;
}

export default function FrequentlyBought({ product }: FrequentlyBoughtProps) {
  const { addItem } = useCart();
  const { data: companions, loading } = useAsync(() => getRelatedProducts(product, 2), [product.id]);

  if (loading || !companions || companions.length === 0) return null;

  const bundle = [product, ...companions];
  const total = bundle.reduce((sum, item) => sum + item.price, 0);

  const addBundle = () => {
    const added = bundle.filter(
      (item) =>
        addItem(item, 1, {
          size: item.sizes?.[0] || '32',
          color: item.colors?.[0] || 'Classic Blue',
        }) === 'added',
    ).length;

    if (added === bundle.length) {
      toast.success(`Added ${added} pairs to your shopping bag`);
    } else if (added > 0) {
      toast.success(`Added ${added} of ${bundle.length} pairs.`);
    } else {
      toast.error('These items are already in your bag at their maximum stock.');
    }
  };

  return (
    <section aria-labelledby="frequently-bought" className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/70">
      <h2 id="frequently-bought" className="section-title">Style &amp; Pair Together</h2>
      <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-center">
        <ul className="flex flex-1 flex-wrap items-center gap-3">
          {bundle.map((item, index) => (
            <li key={item.id} className="flex items-center gap-3">
              {index > 0 && <Plus className="h-4 w-4 text-slate-400" />}
              <div className="w-28">
                <Link
                  to={`/products/${item.id}`}
                  className="block overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200 hover:ring-brass-500"
                >
                  <ProductImage src={item.images[0]} alt={item.name} className="h-28 w-28" />
                </Link>
                <Link
                  to={`/products/${item.id}`}
                  className="mt-2 block line-clamp-2 text-xs font-medium text-slate-800 hover:text-brass-600"
                >
                  {item.name}
                </Link>
                <p className="text-xs font-bold text-navy-900">{formatINR(item.price)}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="space-y-3 lg:w-56">
          <p className="text-sm text-slate-700">
            Total for {bundle.length} pairs: <span className="font-bold text-navy-900">{formatINR(total)}</span>
          </p>
          <button type="button" onClick={addBundle} className="btn-primary w-full">
            Add All {bundle.length} to Bag
          </button>
        </div>
      </div>
    </section>
  );
}
