import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { ShoppingBag, Package, Clock, AlertTriangle } from "lucide-react";

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-purple-100 text-purple-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

function StatCard({ icon: Icon, label, value, color = "blush" }) {
  const colorMap = { blush: "bg-blush-50 text-blush-500", green: "bg-green-50 text-green-500", yellow: "bg-yellow-50 text-yellow-500", red: "bg-red-50 text-red-500" };
  return (
    <div className="bg-white rounded-2xl p-5 shadow-soft">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-xl font-bold text-gray-800">{value}</p>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: orders } = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: () => api.get("/orders/").then((r) => r.data),
  });
  const { data: products } = useQuery({
    queryKey: ["admin", "products"],
    queryFn: () => api.get("/products/").then((r) => r.data.results || r.data),
  });

  const orderList = Array.isArray(orders) ? orders : orders?.results || [];
  const productList = Array.isArray(products) ? products : [];

  const totalRevenue = orderList.filter((o) => o.status === "delivered").reduce((s, o) => s + parseFloat(o.total_amount || 0), 0);
  const pendingOrders = orderList.filter((o) => o.status === "pending").length;
  const lowStock = productList.filter((p) => (p.stock_quantity || 0) < 5).length;
  const recentOrders = [...orderList].slice(0, 8);

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={ShoppingBag} label="Total Orders" value={orderList.length} color="blush" />
        <StatCard icon={Package} label="Revenue" value={formatPrice(totalRevenue)} color="green" />
        <StatCard icon={Clock} label="Pending" value={pendingOrders} color="yellow" />
        <StatCard icon={AlertTriangle} label="Low Stock" value={lowStock} color="red" />
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <div className="px-5 py-4 border-b flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Recent Orders</h2>
          <Link to="/admin/orders" className="text-sm text-blush-500 hover:underline">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-gray-400 text-xs border-b">
              <th className="px-5 py-3 font-medium">Order ID</th>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Amount</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr></thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                  <td className="px-5 py-3 font-medium text-gray-800">#{o.id}</td>
                  <td className="px-5 py-3 text-gray-600">{o.shipping_full_name || o.user_name || "-"}</td>
                  <td className="px-5 py-3 text-gray-700">{formatPrice(o.total_amount)}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[o.status] || "bg-gray-100 text-gray-600"}`}>{o.status}</span>
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-gray-400">No orders yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
