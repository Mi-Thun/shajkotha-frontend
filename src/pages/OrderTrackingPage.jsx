import { useState } from "react";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { Search, Package } from "lucide-react";
import toast from "react-hot-toast";

const STATUS_STEPS = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

export default function OrderTrackingPage() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  async function search(e) {
    e.preventDefault();
    if (!orderId.trim()) return;
    setLoading(true);
    setOrder(null);
    try {
      const { data } = await api.get(`/orders/track/${orderId.trim()}/`);
      setOrder(data);
    } catch {
      toast.error("Order not found. Please check the ID.");
    } finally {
      setLoading(false);
    }
  }

  const currentStep = order ? STATUS_STEPS.findIndex((s) => s.key === order.status) : -1;

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-8">
        <Package className="w-12 h-12 text-blush-400 mx-auto mb-3" />
        <h1 className="font-display text-2xl text-gray-800">Track Your Order</h1>
        <p className="text-gray-500 text-sm mt-1">Enter your order ID to see the current status</p>
      </div>

      <form onSubmit={search} className="flex gap-2 mb-8">
        <input
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          className="input-field flex-1"
          placeholder="Order ID (e.g. 123)"
        />
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          <Search className="w-4 h-4" />
          {loading ? "…" : "Track"}
        </button>
      </form>

      {order && (
        <div className="card p-6 space-y-6">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Order #{order.id}</p>
            <p className="text-sm text-gray-600">{order.shipping_full_name} • {order.shipping_phone}</p>
            <p className="text-sm text-gray-600">{order.shipping_city}{order.shipping_district ? `, ${order.shipping_district}` : ""}</p>
          </div>

          {/* Timeline */}
          <div className="relative">
            <div className="absolute left-3.5 top-4 bottom-4 w-0.5 bg-gray-100" />
            {STATUS_STEPS.map((step, i) => {
              const done = i <= currentStep;
              const active = i === currentStep;
              return (
                <div key={step.key} className="relative flex items-start gap-4 pb-6 last:pb-0">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 z-10 text-xs font-bold ${
                    active ? "bg-blush-400 text-white ring-2 ring-blush-200" : done ? "bg-blush-300 text-white" : "bg-gray-100 text-gray-400"
                  }`}>{i + 1}</div>
                  <div>
                    <p className={`text-sm font-medium ${done ? "text-gray-800" : "text-gray-400"}`}>{step.label}</p>
                    {active && <p className="text-xs text-blush-400 mt-0.5">Current status</p>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Items summary */}
          <div className="border-t pt-4">
            <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Items</p>
            {order.items?.map((item, i) => (
              <div key={i} className="flex justify-between text-sm text-gray-600">
                <span>{item.product_name} × {item.quantity}</span>
                <span>{formatPrice(item.price_at_purchase * item.quantity)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-gray-800 text-sm mt-2 pt-2 border-t">
              <span>Total</span><span>{formatPrice(order.total_amount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
