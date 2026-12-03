import { Link } from 'react-router-dom';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import ProductImage from '@/components/common/ProductImage';
import { useCart } from '@/context/CartContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import type { CartLine } from '@/types';
import { formatINR, getDeliveryLabel } from '@/utils/format';

export default function Cart() {
  const {
    lines,
    itemCount,
    subtotal,
    savings,
    deliveryCharge,
    total,
    setQuantity,
    removeItem,
    clearCart,
    lineKeyFor,
  } = useCart();
  const { settings, openWhatsApp } = useStoreSettings();

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center shadow-card ring-1 ring-slate-200/80">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-400" />
        <h1 className="mt-4 font-serif text-2xl font-bold text-navy-900">Your shopping bag is empty</h1>
        <p className="mt-2 text-sm text-slate-600">
          Explore our six signature jeans fits and add your favourite washes.
        </p>
        <Link to="/products" className="btn-primary mt-6">
          Browse Jeans Collection
        </Link>
      </div>
    );
  }

  const threshold = settings.freeDeliveryThreshold ?? 1499;
  const amountToFreeDelivery = Math.max(0, threshold - subtotal);

  const handleWhatsAppBagOrder = () => {
    const summaryLines = lines
      .map(
        (l, idx) =>
          `${idx + 1}. ${l.product.name} (${l.selectedColor}, Size ${l.selectedSize}) × ${l.quantity} — ${formatINR(l.lineTotal)}`,
      )
      .join('\n');
    openWhatsApp({
      message: `Hello KGN GARMENTS, I would like to enquire about placing an order for my shopping bag:\n\n${summaryLines}\n\nBag Total: ${formatINR(total)}`,
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <section aria-labelledby="cart-heading" className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/80">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h1 id="cart-heading" className="font-serif text-2xl font-bold text-navy-900">
              Shopping Bag
            </h1>
            <p className="text-xs text-slate-500">
              {itemCount} {itemCount === 1 ? 'pair' : 'pairs'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-rose-600 hover:underline"
          >
            Clear Bag
          </button>
        </div>

        {amountToFreeDelivery > 0 && (
          <p className="mt-4 rounded-xl bg-denim-100 px-4 py-3 text-xs font-medium text-navy-900">
            Add <span className="font-bold">{formatINR(amountToFreeDelivery)}</span> more to unlock FREE delivery (orders ₹{threshold}+).
          </p>
        )}

        <ul className="divide-y divide-slate-200">
          {lines.map((line) => {
            const key = lineKeyFor(line);
            return (
              <CartRow
                key={key}
                line={line}
                onQuantityChange={(quantity) => setQuantity(key, quantity)}
                onRemove={() => removeItem(key)}
              />
            );
          })}
        </ul>
      </section>

      <aside className="h-fit space-y-4 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/80 lg:sticky lg:top-36">
        <h2 className="text-base font-bold text-navy-900">Order Summary</h2>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between text-slate-700">
            <dt>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</dt>
            <dd className="font-semibold text-navy-900">{formatINR(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-slate-700">
            <dt>Delivery</dt>
            <dd className="font-semibold text-navy-900">
              {deliveryCharge === 0 ? (
                <span className="font-bold text-emerald-700">FREE</span>
              ) : (
                formatINR(deliveryCharge)
              )}
            </dd>
          </div>
          {savings > 0 && (
            <div className="flex justify-between text-emerald-700">
              <dt>Sample MRP Savings</dt>
              <dd className="font-semibold">-{formatINR(savings)}</dd>
            </div>
          )}
        </dl>

        <div className="flex justify-between border-t border-slate-200 pt-4 text-base">
          <span className="font-bold text-navy-900">Order Total</span>
          <span className="text-xl font-bold text-navy-900">{formatINR(total)}</span>
        </div>

        <p className="text-xs text-slate-500">
          Estimated dispatch:{' '}
          {getDeliveryLabel(Math.max(...lines.map((line) => line.product.deliveryDays || 3)))}
        </p>

        <Link to="/checkout" className="btn-primary w-full py-3">
          Proceed to Checkout
        </Link>

        <button
          type="button"
          onClick={handleWhatsAppBagOrder}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1FB858]"
        >
          <MessageCircle className="h-4 w-4" />
          Order Enquiry on WhatsApp
        </button>

        <Link to="/products" className="block text-center text-xs font-semibold text-brass-600 hover:underline">
          Continue Shopping
        </Link>
      </aside>
    </div>
  );
}

interface CartRowProps {
  line: CartLine;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

function CartRow({ line, onQuantityChange, onRemove }: CartRowProps) {
  const { product, quantity, selectedColor, selectedSize, lineTotal } = line;
  const atLimit = quantity >= product.stock;

  return (
    <li className="flex gap-4 py-5">
      <Link
        to={`/products/${product.id}`}
        className="h-28 w-22 flex-none overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200"
      >
        <ProductImage src={product.images[0]} alt={product.name} className="h-full w-24" />
      </Link>

      <div className="min-w-0 flex-1 space-y-1.5">
        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 text-sm font-bold text-navy-900 hover:text-brass-600"
        >
          {product.name}
        </Link>
        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
          <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">Colour: {selectedColor}</span>
          <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">Size: {selectedSize}</span>
        </div>
        <p className={`text-xs font-semibold ${product.stock <= 5 ? 'text-amber-700' : 'text-emerald-700'}`}>
          {product.stock <= 0
            ? 'Out of stock'
            : product.stock <= 5
              ? `Only ${product.stock} left`
              : 'In stock'}
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <div className="inline-flex items-center rounded-full border border-slate-300 bg-white">
            <button
              type="button"
              onClick={() => onQuantityChange(quantity - 1)}
              disabled={quantity <= 1}
              aria-label={`Decrease quantity of ${product.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-l-full text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[2rem] text-center text-sm font-semibold text-navy-900" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => onQuantityChange(quantity + 1)}
              disabled={atLimit}
              aria-label={`Increase quantity of ${product.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-r-full text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onRemove}
            className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        </div>
      </div>

      <p className="flex-none text-sm font-bold text-navy-900">{formatINR(lineTotal)}</p>
    </li>
  );
}
