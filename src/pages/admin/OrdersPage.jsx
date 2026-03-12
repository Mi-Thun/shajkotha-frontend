import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

const ALL_STATUSES = ["all", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-purple-100 text-purple-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function OrdersPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "orders", statusFilter],
    queryFn: () => api.get(`/orders/${statusFilter !== "all" ? `?status=${statusFilter}` : ""}`).then((r) => r.data.results || r.data),
  });
  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/orders/${id}/update_status/`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "orders"] }); toast.success("Status updated."); },
    onError: () => toast.error("Failed to update status."),
  });

  const orders = Array.isArray(data) ? data : [];

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-6">Orders</h1>

      {/* Status filter tabs */}
      <div className="flex gap-1 flex-wrap mb-6">
        {ALL_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition ${
              statusFilter === s ? "bg-gray-800 text-white" : "bg-white text-gray-500 hover:bg-gray-100 shadow-soft"
            }`}
          >{s}</button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-gray-400 text-xs border-b">
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Payment</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr></thead>
            <tbody>
              {isLoading && <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400 animate-pulse">Loading…</td></tr>}
              {orders.map((o) => (
                <tr key={o.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                  <td className="px-5 py-3">
                    <Link to={`/order-confirmation/${o.id}`} className="font-medium text-blush-500 hover:underline">#{o.id}</Link>
                    <p className="text-xs text-gray-400">{o.items?.length || 0} items</p>
                  </td>
                  <td className="px-5 py-3">
                    <p className="text-gray-700">{o.shipping_full_name}</p>
                    <p className="text-xs text-gray-400">{o.shipping_phone}</p>
                  </td>
                  <td className="px-5 py-3 font-medium text-gray-800">{formatPrice(o.total_amount)}</td>
                  <td className="px-5 py-3 text-gray-600 text-xs capitalize">{o.payment_status || "-"}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[o.status] || "bg-gray-100 text-gray-600"}`}>{o.status}</span>
                  </td>
                  <td className="px-5 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus({ id: o.id, status: e.target.value })}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blush-300 bg-white"
                    >
                      {ALL_STATUSES.filter((s) => s !== "all").map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {!isLoading && orders.length === 0 && <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">No orders found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
