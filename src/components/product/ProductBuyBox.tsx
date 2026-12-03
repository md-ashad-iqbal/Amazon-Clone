import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, MessageCircle, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import WishlistButton from '@/components/product/WishlistButton';
import Rating from '@/components/common/Rating';
import { buildProductWhatsAppMessage } from '@/config/business';
import { CATEGORY_LABELS, COLOR_SWATCH_MAP } from '@/data/categories';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { useAddToCart } from '@/hooks/useAddToCart';
import type { Product } from '@/types';
import { formatINR, getDeliveryLabel, getDiscountPercent } from '@/utils/format';

const MAX_QUANTITY_SELECT = 10;

interface ProductBuyBoxProps {
  product: Product;
}

export default function ProductBuyBox({ product }: ProductBuyBoxProps) {
  const navigate = useNavigate();
  const addToCart = useAddToCart();
  const { settings, openWhatsApp } = useStoreSettings();

  const colors = product.colors?.length ? product.colors : ['Classic Blue'];
  const sizes = product.sizes?.length ? product.sizes : ['28', '30', '32', '34', '36'];

  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [selectedSize, setSelectedSize] = useState(sizes[0]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedColor(colors[0]);
    setSelectedSize(sizes[0]);
    setQuantity(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const discount = getDiscountPercent(product);
  const maxQuantity = Math.min(product.stock, MAX_QUANTITY_SELECT);
  const outOfStock = product.stock <= 0;

  const stockMessage =
    product.stock <= 0
      ? { text: 'Currently Out of Stock', className: 'text-rose-700 bg-rose-50 ring-rose-200' }
      : product.stock <= 5
        ? { text: `Low Stock — Only ${product.stock} left`, className: 'text-amber-800 bg-amber-50 ring-amber-200' }
        : { text: `In Stock (${product.stock} available)`, className: 'text-emerald-800 bg-emerald-50 ring-emerald-200' };

  const handleBuyNow = () => {
    if (addToCart(product, quantity, { size: selectedSize, color: selectedColor }) === 'added') {
      navigate('/cart');
    }
  };

  const handleWhatsAppEnquiry = () => {
    const message = buildProductWhatsAppMessage({
      productName: product.name,
      categoryLabel: CATEGORY_LABELS[product.category] || product.fit,
      color: selectedColor,
      size: selectedSize,
      price: product.price,
    });
    openWhatsApp({
      message,
      productId: product.id,
      productName: product.name,
      category: CATEGORY_LABELS[product.category] || product.fit,
      color: selectedColor,
      size: selectedSize,
    });
  };

  return (
    <div className="space-y-5 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/80">
      {/* Price & Discount */}
      <div>
        <div className="flex flex-wrap items-baseline gap-x-2.5">
          <span className="text-3xl font-bold text-navy-900">{formatINR(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className="text-sm text-slate-400 line-through">
              {formatINR(product.originalPrice)}
            </span>
          )}
          {discount > 0 && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
              {discount}% OFF
            </span>
          )}
        </div>
        <p className="mt-1 text-[11px] text-slate-500">
          Sample storefront price • Confirm retail/bulk rates via WhatsApp
        </p>
      </div>

      {/* Stock Pill */}
      <div>
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${stockMessage.className}`}
        >
          {stockMessage.text}
        </span>
      </div>

      {/* Colour Selection */}
      <div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider text-slate-500">Colour</span>
          <span className="font-semibold text-navy-900">{selectedColor}</span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {colors.map((color) => {
            const active = selectedColor === color;
            return (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-slate-500'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-white/40 ring-1 ring-black/15"
                  style={{ backgroundColor: COLOR_SWATCH_MAP[color] || '#3B6BA5' }}
                />
                <span>{color}</span>
                {active && <Check className="h-3 w-3 text-brass-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Waist Size Selection */}
      <div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider text-slate-500">Waist Size</span>
          <span className="font-semibold text-navy-900">Size {selectedSize}</span>
        </div>
        <div className="mt-2.5 grid grid-cols-6 gap-2">
          {sizes.map((size) => {
            const active = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`rounded-lg border py-2 text-xs font-bold transition ${
                  active
                    ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-navy-900'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity */}
      {!outOfStock && (
        <label className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Quantity</span>
          <select
            value={Math.min(quantity, maxQuantity)}
            onChange={(event) => setQuantity(Number(event.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm font-semibold focus:border-navy-900 focus:outline-none"
          >
            {Array.from({ length: maxQuantity }, (_, index) => index + 1).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      )}

      {/* Primary Actions */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() =>
            addToCart(product, quantity, { size: selectedSize, color: selectedColor })
          }
          disabled={outOfStock}
          className="btn-primary w-full py-3"
        >
          <ShoppingBag className="h-4 w-4 text-brass-400" />
          {outOfStock ? 'Currently Out of Stock' : 'Add to Shopping Bag'}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={outOfStock}
          className="btn-accent w-full py-3"
        >
          Buy Now
        </button>

        <button
          type="button"
          onClick={handleWhatsAppEnquiry}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1FB858] active:scale-[0.98]"
        >
          <MessageCircle className="h-4 w-4 fill-white" />
          Enquire / Order on WhatsApp
        </button>

        <WishlistButton product={product} variant="button" />
      </div>

      {/* Store & Delivery Info */}
      <div className="space-y-2.5 border-t border-slate-200 pt-4 text-xs text-slate-600">
        <p className="flex items-start gap-2">
          <Truck className="mt-0.5 h-4 w-4 flex-none text-brass-600" />
          <span>
            Estimated dispatch by{' '}
            <span className="font-semibold text-navy-900">
              {getDeliveryLabel(product.deliveryDays)}
            </span>{' '}
            • Free delivery ₹{settings.freeDeliveryThreshold}+
          </span>
        </p>
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-emerald-700" />
          <div>
            <p className="font-medium text-slate-700">
              Sold by {settings.shopName} • Okhla, New Delhi
            </p>
            <div className="mt-1">
              <Rating value={product.rating} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
