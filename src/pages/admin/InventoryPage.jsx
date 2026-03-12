import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { AlertTriangle, Check, Pencil } from "lucide-react";
import toast from "react-hot-toast";

function StockEditCell({ product }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(product.stock_quantity ?? 0);
  const { mutate, isPending } = useMutation({
    mutationFn: (qty) => api.patch(`/products/${product.slug}/`, { stock_quantity: parseInt(qty, 10) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "inventory"] }); setEditing(false); toast.success("Stock updated."); },
    onError: () => toast.error("Failed."),
  });
  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <input type="number" min={0} value={val} onChange={(e) => setVal(e.target.value)} className="w-20 border border-gray-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blush-300" />
        <button onClick={() => mutate(val)} disabled={isPending} className="text-green-500 hover:text-green-600"><Check className="w-4 h-4" /></button>
        <button onClick={() => setEditing(false)} className="text-gray-400 hover:text-red-400 text-xs font-bold">✕</button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className={`text-sm font-semibold ${ val < 5 ? "text-red-500" : val < 20 ? "text-yellow-600" : "text-green-600" }`}>{val}</span>
      <button onClick={() => setEditing(true)} className="text-gray-300 hover:text-blush-400 transition"><Pencil className="w-3.5 h-3.5" /></button>
    </div>
  );
}

export default function InventoryPage() {
  const [showLowStock, setShowLowStock] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "inventory"],
    queryFn: () => api.get("/products/?page_size=200").then((r) => r.data.results || r.data),
  });
  const products = (Array.isArray(data) ? data : []).filter((p) => !showLowStock || (p.stock_quantity || 0) < 5);
  const lowCount = (Array.isArray(data) ? data : []).filter((p) => (p.stock_quantity || 0) < 5).length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
        <h1 className="text-xl font-bold text-gray-800 flex-1">Inventory</h1>
        {lowCount > 0 && (
          <button
            onClick={() => setShowLowStock((v) => !v)}
            className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-xl transition ${ showLowStock ? "bg-red-500 text-white" : "bg-red-50 text-red-500 hover:bg-red-100" }`}
          >
            <AlertTriangle className="w-4 h-4" />
            {lowCount} Low Stock {showLowStock ? "(showing only)" : ""}
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-gray-400 text-xs border-b">
              <th className="px-5 py-3">Product</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Material</th>
              <th className="px-5 py-3">Stock</th>
              <th className="px-5 py-3">Status</th>
            </tr></thead>
            <tbody>
              {isLoading && <tr><td colSpan={5} className="px-5 py-8 text-center text-gray-400 animate-pulse">Loading…</td></tr>}
              {products.map((p) => {
                const qty = p.stock_quantity || 0;
                const level = qty === 0 ? "out" : qty < 5 ? "low" : "ok";
                return (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {p.primary_image && <img src={p.primary_image} alt={p.name} className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />}
                        <span className="font-medium text-gray-800 line-clamp-1">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500 text-xs">{p.category_name || "-"}</td>
                    <td className="px-5 py-3 text-gray-500 text-xs capitalize">{p.material || "-"}</td>
                    <td className="px-5 py-3"><StockEditCell product={p} /></td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${ level === "out" ? "bg-red-100 text-red-600" : level === "low" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700" }`}>
                        {level === "out" ? "Out of Stock" : level === "low" ? "Low Stock" : "In Stock"}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {!isLoading && products.length === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-gray-400">No products</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
