import { useSearchParams } from "react-router-dom";
import { useCategories } from "@/hooks/useProducts";
import { cn } from "@/lib/utils";

const MATERIALS = [
  { value: "gold_plated", label: "Gold Plated" },
  { value: "silver", label: "Silver" },
  { value: "oxidized", label: "Oxidized" },
  { value: "pearl", label: "Pearl" },
  { value: "stone", label: "Stone" },
  { value: "copper", label: "Copper" },
  { value: "other", label: "Other" },
];

const OCCASIONS = [
  { value: "casual", label: "Casual" },
  { value: "party", label: "Party" },
  { value: "bridal", label: "Bridal" },
  { value: "festive", label: "Festive" },
  { value: "office", label: "Office" },
];

const PRICE_RANGES = [
  { label: "Under ৳500", min: 0, max: 500 },
  { label: "৳500 – ৳1,000", min: 500, max: 1000 },
  { label: "৳1,000 – ৳2,500", min: 1000, max: 2500 },
  { label: "৳2,500 – ৳5,000", min: 2500, max: 5000 },
  { label: "Above ৳5,000", min: 5000, max: "" },
];

export default function ProductFilter({ onClose }) {
  const [params, setParams] = useSearchParams();
  const { data: categories = [] } = useCategories();

  function set(key, value) {
    const next = new URLSearchParams(params);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.delete("page");
    setParams(next);
  }

  function toggle(key, value) {
    const current = params.get(key);
    set(key, current === value ? "" : value);
  }

  function clearAll() {
    setParams(new URLSearchParams());
    onClose?.();
  }

  const activeCount = [...params.keys()].filter((k) => k !== "search" && k !== "page").length;

  return (
    <aside className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-700">Filters {activeCount > 0 && <span className="text-xs text-blush-500 ml-1">({activeCount} active)</span>}</h3>
        {activeCount > 0 && (
          <button onClick={clearAll} className="text-xs text-blush-500 hover:underline">Clear all</button>
        )}
      </div>

      {/* Category */}
      <FilterSection title="Category">
        <div className="space-y-1.5">
          <button
            onClick={() => set("category", "")}
            className={cn("text-sm text-left w-full py-0.5", !params.get("category") ? "text-blush-500 font-medium" : "text-gray-600 hover:text-blush-500")}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => set("category", c.slug)}
              className={cn("text-sm text-left w-full py-0.5", params.get("category") === c.slug ? "text-blush-500 font-medium" : "text-gray-600 hover:text-blush-500")}
            >
              {c.name}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Price */}
      <FilterSection title="Price">
        <div className="space-y-1.5">
          {PRICE_RANGES.map((r) => {
            const active = params.get("min_price") === String(r.min) && params.get("max_price") === String(r.max);
            return (
              <button
                key={r.label}
                onClick={() => {
                  if (active) {
                    set("min_price", ""); set("max_price", "");
                  } else {
                    const next = new URLSearchParams(params);
                    next.set("min_price", r.min);
                    if (r.max) next.set("max_price", r.max); else next.delete("max_price");
                    setParams(next);
                  }
                }}
                className={cn("text-sm text-left w-full py-0.5", active ? "text-blush-500 font-medium" : "text-gray-600 hover:text-blush-500")}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Material */}
      <FilterSection title="Material">
        <div className="flex flex-wrap gap-2">
          {MATERIALS.map((m) => (
            <button
              key={m.value}
              onClick={() => toggle("material", m.value)}
              className={cn(
                "text-xs px-3 py-1 rounded-full border transition-colors",
                params.get("material") === m.value
                  ? "bg-blush-500 text-white border-blush-500"
                  : "border-gray-200 text-gray-600 hover:border-blush-400"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Occasion */}
      <FilterSection title="Occasion">
        <div className="flex flex-wrap gap-2">
          {OCCASIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => toggle("occasion", o.value)}
              className={cn(
                "text-xs px-3 py-1 rounded-full border transition-colors",
                params.get("occasion") === o.value
                  ? "bg-blush-500 text-white border-blush-500"
                  : "border-gray-200 text-gray-600 hover:border-blush-400"
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={params.get("in_stock") === "true"}
            onChange={(e) => set("in_stock", e.target.checked ? "true" : "")}
            className="accent-blush-500"
          />
          <span className="text-sm text-gray-600">In Stock Only</span>
        </label>
      </FilterSection>
    </aside>
  );
}

function FilterSection({ title, children }) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">{title}</h4>
      {children}
    </div>
  );
}
