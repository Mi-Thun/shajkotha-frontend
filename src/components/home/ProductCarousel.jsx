import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import ProductCard from "@/components/product/ProductCard";

export default function ProductCarousel({ title, products = [], isLoading, viewAllLink }) {
  const ref = useRef(null);

  const scroll = (dir) => {
    if (ref.current) {
      ref.current.scrollBy({ left: dir * 260, behavior: "smooth" });
    }
  };

  return (
    <section className="py-10 px-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-2xl text-gray-800">{title}</h2>
        <div className="flex items-center gap-3">
          {viewAllLink && (
            <Link
              to={viewAllLink}
              className="text-sm text-blush-500 hover:text-blush-600 font-medium transition-colors"
            >
              View All →
            </Link>
          )}
          <div className="flex gap-2">
            <button
              onClick={() => scroll(-1)}
              className="border border-gray-200 rounded-full p-1.5 hover:border-blush-400 hover:text-blush-500 transition"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => scroll(1)}
              className="border border-gray-200 rounded-full p-1.5 hover:border-blush-400 hover:text-blush-500 transition"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Scroll container */}
      <div
        ref={ref}
        className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide"
        style={{ scrollbarWidth: "none" }}
      >
        {isLoading
          ? [...Array(6)].map((_, i) => (
              <div key={i} className="snap-start flex-shrink-0 w-52 bg-white rounded-2xl overflow-hidden animate-pulse">
                <div className="w-full h-52 bg-gray-200" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))
          : products.map((product) => (
              <div key={product.id} className="snap-start flex-shrink-0 w-52">
                <ProductCard product={product} />
              </div>
            ))}
      </div>
    </section>
  );
}
