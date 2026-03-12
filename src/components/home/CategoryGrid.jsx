import { Link } from "react-router-dom";
import { useCategories } from "@/hooks/useProducts";

const FALLBACK_ICON = "💎";

const CATEGORY_ICONS = {
  earrings: "👂",
  necklaces: "📿",
  rings: "💍",
  bracelets: "⌚",
  bridal: "👰",
  bangles: "🪬",
  anklets: "🦶",
  sets: "✨",
};

export default function CategoryGrid() {
  const { data: categories = [], isLoading } = useCategories();

  if (isLoading) {
    return (
      <section className="py-6 px-4 max-w-7xl mx-auto">
        <h2 className="font-display text-xl text-center mb-5 text-gray-800">Shop by Category</h2>
        <div className="flex gap-4 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 animate-pulse flex-shrink-0">
              <div className="w-14 h-14 rounded-full bg-gray-200" />
              <div className="h-3 w-12 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="py-6 px-4 max-w-7xl mx-auto">
      <h2 className="font-display text-xl text-center mb-5 text-gray-800">Shop by Category</h2>
      <div
        className="flex gap-5 overflow-x-auto pb-1 justify-start md:justify-center flex-nowrap"
        style={{ scrollbarWidth: "none" }}
      >
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={`/products?category=${cat.slug}`}
            className="flex flex-col items-center gap-1.5 group flex-shrink-0"
          >
            <div className="w-14 h-14 rounded-full bg-blush-50 border-2 border-transparent group-hover:border-blush-300 transition-all duration-200 overflow-hidden flex items-center justify-center shadow-sm">
              {cat.image ? (
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-xl">
                  {CATEGORY_ICONS[cat.slug] || FALLBACK_ICON}
                </span>
              )}
            </div>
            <span className="text-xs text-gray-600 group-hover:text-blush-500 text-center font-medium transition-colors whitespace-nowrap">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
