import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Ban, Clock, MapPin, Package } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/services/api';
import type { Order } from '@/types';
import { formatINR } from '@/utils/format';
import ProductImage from '@/components/common/ProductImage';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function OrderDetails() {
  const { orderId } = useParams();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate(`/login?redirect=/orders/${orderId || ''}`);
      return;
    }

    if (!orderId) return;
    apiClient
      .get(`/orders/${orderId}`)
      .then((res) => {
        if (res.data.success && res.data.order) {
          setOrder(res.data.order);
        }
      })
      .catch((err: unknown) => {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        toast.error(axiosErr.response?.data?.message || 'Could not load order.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [orderId, isAuthenticated, authLoading, navigate]);

  const handleCancel = async () => {
    if (!order) return;
    if (!confirm('Are you sure you want to cancel this order?')) return;

    setCancelling(true);
    try {
      const res = await apiClient.put(`/orders/${order.orderId}/cancel`);
      if (res.data.success) {
        toast.success('Order cancelled successfully.');
        setOrder((prev) => (prev ? { ...prev, status: 'Cancelled' } : null));
      } else {
        toast.error(res.data.message || 'Failed to cancel order.');
      }
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast.error(axiosErr.response?.data?.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 py-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200">
        <Package className="mx-auto h-12 w-12 text-slate-400" />
        <h1 className="mt-4 font-serif text-xl font-bold text-navy-900">Order Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">We could not locate this order in your account.</p>
        <Link to="/orders" className="btn-primary mt-6 inline-flex">
          View All Orders
        </Link>
      </div>
    );
  }

  const isCancelled = order.status === 'Cancelled';
  const currentStepIndex = isCancelled ? -1 : STATUS_STEPS.indexOf(order.status);

  return (
    <div className="mx-auto max-w-4xl space-y-6 py-4">
      <div className="flex items-center justify-between">
        <Link to="/orders" className="flex items-center gap-1.5 text-xs font-bold text-brass-600 hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Back to all orders
        </Link>
        <span className="text-xs font-semibold text-slate-500">Order # {order.orderId}</span>
      </div>

      <header className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="font-serif text-2xl font-bold text-navy-900">Order Details</h1>
            <p className="mt-1 text-xs text-slate-500">
              Ordered on{' '}
              {new Date(order.createdAt).toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>

          <div>
            {isCancelled ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                <Ban className="h-4 w-4" />
                Cancelled
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                <Clock className="h-4 w-4" />
                {order.status}
              </span>
            )}
          </div>
        </div>

        {!isCancelled && (
          <div className="py-6">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">Order Progress</h3>
            <div className="grid grid-cols-5 gap-2 text-center">
              {STATUS_STEPS.map((step, idx) => {
                const isPassed = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <div key={step} className="flex flex-col items-center">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                        isPassed ? 'bg-navy-900 text-brass-400' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`mt-2 text-[11px] ${
                        isCurrent ? 'font-bold text-navy-900' : isPassed ? 'font-medium text-slate-800' : 'text-slate-400'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-center text-xs text-slate-600">
              Estimated Delivery: <strong className="text-navy-900">{order.estimatedDeliveryDate}</strong>
            </div>
          </div>
        )}

        {(order.status === 'Processing' || order.status === 'Confirmed') && (
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="rounded-full border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
            >
              {cancelling ? 'Cancelling Order...' : 'Cancel Order'}
            </button>
          </div>
        )}
      </header>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="flex items-center gap-2 text-sm font-bold text-navy-900">
            <MapPin className="h-4 w-4 text-brass-600" />
            Delivery Address
          </h2>
          <div className="mt-3 text-xs leading-relaxed text-slate-700">
            <p className="font-bold text-navy-900">{order.shippingAddress?.fullName}</p>
            <p>{order.shippingAddress?.street}</p>
            <p>
              {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}
            </p>
            <p className="mt-1 text-slate-500">Phone: {order.shippingAddress?.phone}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-sm font-bold text-navy-900">Fulfilment &amp; Payment</h2>
          <div className="mt-3 space-y-1 text-xs text-slate-700">
            <p>
              <span className="font-medium text-slate-500">Method: </span>
              <strong>{order.paymentMethod === 'STORE_PICKUP' ? 'In-Store Pickup' : 'Cash / UPI on Delivery'}</strong>
            </p>
            <p>
              <span className="font-medium text-slate-500">Payment Status: </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-navy-900">{order.paymentStatus}</span>
            </p>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3 text-xs">
            <div className="flex justify-between py-0.5">
              <span className="text-slate-500">Subtotal:</span>
              <span className="font-semibold text-navy-900">{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between py-0.5">
              <span className="text-slate-500">Delivery:</span>
              <span className="font-semibold text-navy-900">
                {order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-navy-900">
              <span>Total Payable:</span>
              <span>{formatINR(order.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-base font-bold text-navy-900">Items Ordered ({order.items?.length})</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {order.items?.map((item, idx) => (
            <div key={`${item.productId}-${idx}`} className="flex items-center gap-4 py-4">
              <Link
                to={`/products/${item.productId}`}
                className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200"
              >
                <ProductImage src={item.image} alt={item.name} className="h-full w-full" />
              </Link>
              <div className="flex-1 text-xs">
                <Link to={`/products/${item.productId}`} className="line-clamp-2 text-sm font-bold text-navy-900 hover:text-brass-600">
                  {item.name}
                </Link>
                <p className="mt-0.5 text-slate-500">
                  {[item.selectedColor, item.selectedSize ? `Size ${item.selectedSize}` : ''].filter(Boolean).join(' • ')}
                </p>
                <p className="mt-1 font-semibold text-navy-900">
                  {formatINR(item.price)} × {item.quantity}
                </p>
              </div>
              <p className="text-sm font-bold text-navy-900">{formatINR(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
