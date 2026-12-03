import { useState, useEffect, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, MessageCircle, Plus, ShieldCheck, ShoppingBag, Store, Truck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { apiClient } from '@/services/api';
import { formatINR } from '@/utils/format';
import ProductImage from '@/components/common/ProductImage';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { user, isAuthenticated, addAddress } = useAuth();
  const { lines, subtotal, savings, deliveryCharge, total, itemCount, clearCart, lineKeyFor } = useCart();
  const { settings, openWhatsApp } = useStoreSettings();
  const navigate = useNavigate();

  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'STORE_PICKUP'>('COD');
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (user?.addresses && user.addresses.length > 0) {
      const defaultAddr = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setSelectedAddressId(defaultAddr.id);
    } else {
      setIsAddingAddress(true);
    }
  }, [user]);

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-400" />
        <h1 className="mt-4 font-serif text-2xl font-bold text-navy-900">Your shopping bag is empty</h1>
        <p className="mt-2 text-sm text-slate-600">
          Add jeans to your bag before proceeding to checkout.
        </p>
        <Link to="/products" className="btn-primary mt-6 inline-flex">
          Browse Jeans Collection
        </Link>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <Lock className="mx-auto h-12 w-12 text-brass-600" />
        <h1 className="mt-4 font-serif text-2xl font-bold text-navy-900">Sign in to Place Order</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to save your delivery address and track your order with {settings.shopName}, or enquire directly on WhatsApp.
        </p>
        <div className="mt-6 space-y-3">
          <Link to="/login?redirect=/checkout" className="btn-primary w-full">
            Sign In
          </Link>
          <Link to="/register?redirect=/checkout" className="btn-secondary w-full">
            Create Customer Account
          </Link>
          <button
            type="button"
            onClick={() => {
              const summary = lines
                .map(
                  (l) =>
                    `• ${l.product.name} (${l.selectedColor}, Size ${l.selectedSize}) × ${l.quantity} = ${formatINR(l.lineTotal)}`,
                )
                .join('\n');
              openWhatsApp({
                message: `Hello KGN GARMENTS, I want to place an order:\n\n${summary}\n\nTotal: ${formatINR(total)}`,
              });
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-2.5 text-sm font-bold text-white hover:bg-[#1FB858]"
          >
            <MessageCircle className="h-4 w-4" />
            Order via WhatsApp Instead
          </button>
        </div>
      </div>
    );
  }

  const selectedAddress = user?.addresses?.find((a) => a.id === selectedAddressId);

  const handleAddNewAddress = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !street || !city || !state || !postalCode) {
      toast.error('Please fill in all address fields.');
      return;
    }

    const success = await addAddress({
      fullName,
      phone,
      street,
      city,
      state,
      postalCode,
      isDefault: !user?.addresses || user.addresses.length === 0,
    });

    if (success) {
      setIsAddingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select or add a delivery address.');
      setIsAddingAddress(true);
      return;
    }

    setPlacingOrder(true);
    try {
      const orderPayload = {
        items: lines.map((l) => ({
          productId: l.product.id,
          quantity: l.quantity,
          selectedSize: l.selectedSize,
          selectedColor: l.selectedColor,
        })),
        shippingAddress: {
          fullName: selectedAddress.fullName,
          phone: selectedAddress.phone,
          street: selectedAddress.street,
          city: selectedAddress.city,
          state: selectedAddress.state,
          postalCode: selectedAddress.postalCode,
        },
        paymentMethod,
      };

      const res = await apiClient.post('/orders', orderPayload);
      if (res.data.success && res.data.order) {
        clearCart();
        toast.success('Order request placed!');
        navigate(`/order-success/${res.data.order.orderId}`);
        return;
      }
      toast.error(res.data.message || 'Failed to place order.');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      const msg = axiosErr.response?.data?.message || 'Failed to place order. Please try again.';
      toast.error(msg);
    } finally {
      setPlacingOrder(false);
    }
  };

  const effectiveDeliveryCharge = paymentMethod === 'STORE_PICKUP' ? 0 : deliveryCharge;
  const effectiveTotal = subtotal + effectiveDeliveryCharge;

  return (
    <div className="mx-auto max-w-[1300px] py-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-navy-900">Checkout</h1>
          <p className="text-xs text-slate-500">
            {settings.shopName} ({itemCount} {itemCount === 1 ? 'pair' : 'pairs'})
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <ShieldCheck className="h-4 w-4" />
          <span>Pay on Delivery or Store Pickup — No Advance Online Card Required</span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Step 1: Delivery / Contact Address */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                  1
                </span>
                <h2 className="text-lg font-bold text-navy-900">Delivery &amp; Contact Address</h2>
              </div>
              {!isAddingAddress && (
                <button
                  type="button"
                  onClick={() => setIsAddingAddress(true)}
                  className="flex items-center gap-1 text-xs font-bold text-brass-600 hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add new address
                </button>
              )}
            </div>

            {user?.addresses && user.addresses.length > 0 && !isAddingAddress && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {user.addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`cursor-pointer rounded-xl p-4 transition ring-1 ${
                        isSelected
                          ? 'bg-brass-100/40 ring-2 ring-navy-900'
                          : 'bg-white ring-slate-200 hover:ring-slate-400'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span className="text-sm font-bold text-navy-900">{addr.fullName}</span>
                        {addr.isDefault && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{addr.street}</p>
                      <p className="text-xs text-slate-600">
                        {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">Phone: {addr.phone}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {isAddingAddress && (
              <form onSubmit={handleAddNewAddress} className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <h3 className="text-sm font-bold text-navy-900">Add delivery address</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-navy-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-navy-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">House No., Street, Locality</label>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Street address"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">City</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="New Delhi"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-navy-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">State</label>
                    <input
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Delhi"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-navy-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">PIN Code</label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="110025"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-navy-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button type="submit" className="btn-primary px-4 py-2 text-xs">
                    Save &amp; Use Address
                  </button>
                  {user?.addresses && user.addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsAddingAddress(false)}
                      className="btn-secondary px-4 py-2 text-xs"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}
          </section>

          {/* Step 2: Fulfilment & Payment */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                2
              </span>
              <h2 className="text-lg font-bold text-navy-900">Fulfilment &amp; Payment Method</h2>
            </div>

            <div className="mt-4 space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl p-4 transition ring-1 ${
                  paymentMethod === 'COD' ? 'bg-brass-100/30 ring-2 ring-navy-900' : 'ring-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-0.5 accent-navy-900"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-navy-900" />
                    <span className="text-sm font-bold text-navy-900">Cash / UPI on Delivery</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Pay in person when your jeans arrive. Payment status remains Pending until collected.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl p-4 transition ring-1 ${
                  paymentMethod === 'STORE_PICKUP' ? 'bg-brass-100/30 ring-2 ring-navy-900' : 'ring-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'STORE_PICKUP'}
                  onChange={() => setPaymentMethod('STORE_PICKUP')}
                  className="mt-0.5 accent-navy-900"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Store className="h-4 w-4 text-navy-900" />
                    <span className="text-sm font-bold text-navy-900">In-Store Pickup (FREE)</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Reserve your pairs and collect at {settings.address}
                  </p>
                </div>
              </label>
            </div>
          </section>

          {/* Step 3: Review */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                3
              </span>
              <h2 className="text-lg font-bold text-navy-900">Review Selected Jeans</h2>
            </div>

            <ul className="mt-4 divide-y divide-slate-100">
              {lines.map((line) => (
                <li key={lineKeyFor(line)} className="flex gap-4 py-3">
                  <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100 ring-1 ring-slate-200">
                    <ProductImage src={line.product.images[0]} alt={line.product.name} className="h-full w-full" />
                  </div>
                  <div className="flex-1 text-xs">
                    <p className="font-bold text-navy-900 line-clamp-1">{line.product.name}</p>
                    <p className="text-slate-500">
                      {line.selectedColor} • Size {line.selectedSize} • Qty: {line.quantity}
                    </p>
                    <p className="mt-1 font-bold text-navy-900">{formatINR(line.lineTotal)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:sticky lg:top-36">
          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={placingOrder}
            className="btn-primary w-full py-3"
          >
            {placingOrder ? 'Confirming Request...' : 'Place Order Request'}
          </button>

          <p className="text-center text-[11px] text-slate-500">
            Online orders are recorded as Pending payment until confirmed on delivery or at our Batla House store.
          </p>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-sm font-bold text-navy-900">Order Summary</h3>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <dt>Items ({itemCount}):</dt>
                <dd className="font-semibold text-navy-900">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Delivery:</dt>
                <dd className="font-semibold text-navy-900">
                  {effectiveDeliveryCharge === 0 ? (
                    <span className="font-bold text-emerald-700">FREE</span>
                  ) : (
                    formatINR(effectiveDeliveryCharge)
                  )}
                </dd>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Savings:</dt>
                  <dd className="font-bold">-{formatINR(savings)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-3 text-sm font-bold text-navy-900">
                <dt>Payable Total:</dt>
                <dd className="text-base">{formatINR(effectiveTotal)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
