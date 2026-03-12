import HeroBanner from "@/components/home/HeroBanner";
import CategoryGrid from "@/components/home/CategoryGrid";
import ProductCarousel from "@/components/home/ProductCarousel";
import { useFeaturedProducts, useNewArrivals, useCategories, useProductsByCategory } from "@/hooks/useProducts";
import { Link } from "react-router-dom";

const CATEGORY_EMOJIS = {
  earrings: "👂",
  necklaces: "📿",
  rings: "💍",
  bracelets: "💫",
  bridal: "👰",
  bangles: "🪬",
  anklets: "✨",
  sets: "🎁",
};

function CategoryCarouselRow({ category }) {
  const { data: products = [], isLoading } = useProductsByCategory(category.slug);
  if (!isLoading && products.length === 0) return null;
  const emoji = CATEGORY_EMOJIS[category.slug] ?? "💎";
  return (
    <ProductCarousel
      title={`${emoji} ${category.name}`}
      products={products}
      isLoading={isLoading}
      viewAllLink={`/products?category=${category.slug}`}
    />
  );
}

export default function HomePage() {
  const { data: featured = [], isLoading: loadingFeatured } = useFeaturedProducts();
  const { data: newArrivals = [], isLoading: loadingNew } = useNewArrivals();
  const { data: categories = [] } = useCategories();

  return (
    <div>
      <HeroBanner />
      <CategoryGrid />

      {/* Trending Now */}
      <ProductCarousel title="Trending Now ✨" products={featured} isLoading={loadingFeatured} />

      {/* Special Banner */}
      <section className="my-8 mx-4 sm:mx-6 max-w-7xl lg:mx-auto rounded-3xl bg-gradient-to-r from-gold-100 to-amber-50 overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between px-8 py-10 gap-6">
          <div>
            <p className="text-xs font-semibold text-gold-600 uppercase tracking-widest mb-2">Limited Time</p>
            <h2 className="font-display text-3xl font-bold text-gray-800">Bridal Season Sale</h2>
            <p className="text-gray-500 mt-1">Up to 30% off on bridal jewelry sets</p>
          </div>
          <Link to="/products?occasion=bridal" className="btn-primary whitespace-nowrap">
            Shop Bridal →
          </Link>
        </div>
      </section>

      {/* New Arrivals */}
      <ProductCarousel title="New Arrivals 🌸" products={newArrivals} isLoading={loadingNew} />

      {/* Per-category rows */}
      {categories.map((cat) => (
        <CategoryCarouselRow key={cat.id} category={cat} />
      ))}
    </div>
  );
}
