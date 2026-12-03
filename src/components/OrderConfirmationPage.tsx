import React from 'react';
import { CheckCircle2, Package, ArrowRight, Truck } from 'lucide-react';
import { AppRoute, OrderRecord } from '../types';
import { formatINR } from '../data/products';

interface OrderConfirmationPageProps {
  order?: OrderRecord;
  onNavigate: (route: AppRoute) => void;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({
  order,
  onNavigate,
}) => {
  if (!order) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-16 text-center">
        <p className="font-display text-2xl text-[#113124]">Order record not found.</p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'home' })}
          className="mt-4 px-5 py-2.5 rounded-lg bg-[#113124] text-[#FAF7F0] text-sm font-semibold cursor-pointer"
        >
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-8 py-12 lg:py-16">
      <div className="bg-[#FFFDF8] border border-[#E5DCC9] rounded-xl overflow-hidden shadow-sm">
        {/* Confirmation Header Banner */}
        <div className="bg-[#113124] text-[#FAF7F0] px-6 sm:px-8 py-8">
          <div className="flex items-center gap-3 text-[#E5C982]">
            <CheckCircle2 className="w-7 h-7 shrink-0" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              Order Confirmed · Demo Receipt
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold">
            Thank you, {order.customer.fullName}
          </h1>
          <p className="mt-2 text-sm text-[#FAF7F0]/85">
            Order <strong>#{order.orderNumber}</strong> is confirmed and being prepared by
            our Srinagar &amp; Pampore dispatch desk.
          </p>
        </div>

        {/* Details Grid */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-[#E5DCC9] text-sm">
            <div>
              <p className="text-xs text-[#4c5750]">Order Number</p>
              <p className="font-semibold text-[#113124] mt-0.5 tabular-nums">
                #{order.orderNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4c5750]">Estimated Delivery</p>
              <p className="font-semibold text-[#113124] mt-0.5 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#9E7A28]" />
                <span>{order.estimatedDelivery}</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4c5750]">Payment Method</p>
              <p className="font-semibold text-[#113124] mt-0.5">{order.paymentMethod}</p>
            </div>
          </div>

          {/* Shipping Destination */}
          <div className="pb-6 border-b border-[#E5DCC9]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#4c5750] mb-2">
              Shipping Destination
            </h2>
            <p className="text-sm font-semibold text-[#113124]">{order.customer.fullName}</p>
            <p className="text-sm text-[#4c5750] mt-0.5">
              {order.customer.address}, {order.customer.city}, {order.customer.state} —{' '}
              {order.customer.postalCode}
            </p>
            <p className="text-xs text-[#4c5750] mt-1">
              {order.customer.email} · {order.customer.phone}
            </p>
          </div>

          {/* Itemized Summary */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#4c5750] mb-3">
              Items Ordered
            </h2>
            <div className="divide-y divide-[#E5DCC9]">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#17201B]">{item.name}</p>
                    <p className="text-xs text-[#4c5750]">
                      {item.variantLabel} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-[#113124] tabular-nums">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Totals */}
          <div className="bg-[#FAF7F0] border border-[#E5DCC9] rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#4c5750]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatINR(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#215741]">
                <span>Promo Discount ({order.promoCode})</span>
                <span className="tabular-nums">-{formatINR(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#4c5750]">
              <span>Shipping</span>
              <span className="tabular-nums">
                {order.shipping === 0 ? 'Complimentary' : formatINR(order.shipping)}
              </span>
            </div>
            <div className="pt-2 border-t border-[#E5DCC9] flex justify-between font-bold text-base text-[#113124]">
              <span>Total Paid</span>
              <span className="tabular-nums">{formatINR(order.total)}</span>
            </div>
          </div>

          {/* Navigation Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'account' })}
              className="px-5 py-2.5 rounded-lg border border-[#113124] text-[#113124] hover:bg-[#F2ECE0] text-sm font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Package className="w-4 h-4" />
              <span>View in My Orders</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'All', search: '' })}
              className="px-6 py-2.5 rounded-lg bg-[#113124] hover:bg-[#184231] text-[#FAF7F0] text-sm font-semibold flex items-center gap-2 cursor-pointer"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4 text-[#E5C982]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
