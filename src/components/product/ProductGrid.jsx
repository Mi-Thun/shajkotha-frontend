import ProductCard from "./ProductCard";

export default function ProductGrid({ products = [], isLoading, cols = 4 }) {
  const grid = {
    2: "grid-cols-2",
    3: "grid-cols-2 sm:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  }[cols] ?? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";

  if (isLoading) {
    return (
      <div className={`grid ${grid} gap-4`}>
        {[...Array(8)].map((_, i) => (
          <div key={i} className="rounded-2xl overflow-hidden bg-white animate-pulse shadow-sm">
            <div className="aspect-square bg-gray-200" />
            <div className="p-3 space-y-2">
              <div className="h-3 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
              <div className="h-4 bg-gray-200 rounded w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="col-span-full flex flex-col items-center justify-center py-16 text-gray-400 gap-3">
        <span className="text-5xl">💎</span>
        <p className="text-base font-medium">No products found.</p>
        <p className="text-sm">Try adjusting your filters or search.</p>
      </div>
    );
  }

  return (
    <div className={`grid ${grid} gap-4`}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
