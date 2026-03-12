import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { CheckCircle, Package, MapPin } from "lucide-react";

const STATUS_STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const { data: order, isLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => {
      const { data } = await api.get(`/orders/${orderId}/`);
      return data;
    },
    enabled: !!orderId,
  });

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 rounded-full bg-blush-100 animate-pulse mx-auto mb-4" />
        <div className="h-4 bg-gray-100 rounded w-48 mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-8">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h1 className="font-display text-2xl text-gray-800 mb-2">Order Placed!</h1>
        <p className="text-gray-500 text-sm">Order #{orderId} has been confirmed. We&apos;ll notify you about updates.</p>
      </div>

      {order && (
        <div className="space-y-4">
          {/* Items */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2"><Package className="w-4 h-4" /> Items Ordered</h2>
            <div className="space-y-3">
              {order.items?.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-gray-700">{item.product_name} × {item.quantity}</span>
                  <span className="text-gray-800 font-medium">{formatPrice(item.price_at_purchase * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t mt-3 pt-3 space-y-1.5">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Shipping</span><span>{parseFloat(order.shipping_charge) === 0 ? "Free" : formatPrice(order.shipping_charge)}</span>
              </div>
              {parseFloat(order.discount_amount) > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span><span>-{formatPrice(order.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-800 text-sm border-t pt-1">
                <span>Total</span><span>{formatPrice(order.total_amount)}</span>
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-700 mb-3 flex items-center gap-2"><MapPin className="w-4 h-4" /> Shipping To</h2>
            <p className="text-sm text-gray-600">{order.shipping_full_name}</p>
            <p className="text-sm text-gray-600">{order.shipping_phone}</p>
            <p className="text-sm text-gray-600">{order.shipping_street}, {order.shipping_city}{order.shipping_district ? `, ${order.shipping_district}` : ""}</p>
          </div>

          {/* Status */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-700 mb-4">Order Status</h2>
            <div className="flex items-center gap-0">
              {STATUS_STEPS.map((step, i) => {
                const orderIdx = STATUS_STEPS.indexOf(order.status || "pending");
                const done = i <= orderIdx;
                return (
                  <div key={step} className="flex items-center flex-1 last:flex-none">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${done ? "bg-blush-400 text-white" : "bg-gray-100 text-gray-400"}`}>{i + 1}</div>
                    <div className="hidden sm:block text-[10px] text-center mt-1 text-gray-500 ml-0.5" style={{fontSize:"9px"}}>{step}</div>
                    {i < STATUS_STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${done ? "bg-blush-300" : "bg-gray-200"}`} />}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3">
            <Link to="/track-order" className="btn-outline flex-1 text-center text-sm">Track Order</Link>
            <Link to="/" className="btn-primary flex-1 text-center text-sm">Continue Shopping</Link>
          </div>
        </div>
      )}
    </div>
  );
}
