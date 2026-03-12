import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import ProductGrid from "@/components/product/ProductGrid";
import ProductFilter from "@/components/product/ProductFilter";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { value: "-created_at", label: "Newest First" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "name", label: "Name: A–Z" },
];

export default function ProductListPage() {
  const [params, setParams] = useSearchParams();
  const [filterOpen, setFilterOpen] = useState(false);

  const ordering = params.get("ordering") || "-created_at";
  const search = params.get("search") || "";

  const queryParams = Object.fromEntries(params.entries());
  const { data, isLoading } = useProducts(queryParams);

  const products = data?.results || data || [];
  const count = data?.count || products.length;

  function setSort(value) {
    const next = new URLSearchParams(params);
    next.set("ordering", value);
    setParams(next);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl text-gray-800">
            {search ? `Results for "${search}"` : "All Jewelry"}
          </h1>
          {!isLoading && (
            <p className="text-sm text-gray-400 mt-0.5">{count} products found</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {/* Mobile filter toggle */}
          <button
            className="md:hidden flex items-center gap-2 text-sm border border-gray-200 rounded-full px-3 py-1.5"
            onClick={() => setFilterOpen(true)}
          >
            <SlidersHorizontal size={15} />
            Filters
          </button>
          {/* Sort */}
          <select
            value={ordering}
            onChange={(e) => setSort(e.target.value)}
            className="text-sm border border-gray-200 rounded-full px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blush-200"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar — desktop */}
        <div className="hidden md:block w-56 flex-shrink-0">
          <ProductFilter />
        </div>

        {/* Products */}
        <div className="flex-1">
          <ProductGrid products={products} isLoading={isLoading} />
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filterOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setFilterOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-72 bg-white z-50 overflow-y-auto p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-800">Filters</h2>
              <button onClick={() => setFilterOpen(false)} className="text-gray-400">
                <X size={20} />
              </button>
            </div>
            <ProductFilter onClose={() => setFilterOpen(false)} />
          </div>
        </>
      )}
    </div>
  );
}
