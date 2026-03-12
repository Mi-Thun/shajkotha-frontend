import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingBag, Heart, Share2, ChevronRight } from "lucide-react";
import { useProduct, useProductReviews } from "@/hooks/useProducts";
import { useWishlist, useWishlistToggle } from "@/hooks/useWishlist";
import useCartStore from "@/store/cartStore";
import useAuthStore from "@/store/authStore";
import ImageGallery from "@/components/product/ImageGallery";
import StarRating from "@/components/ui/StarRating";
import ProductGrid from "@/components/product/ProductGrid";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { data: product, isLoading, error } = useProduct(slug);
  const { data: reviews = [] } = useProductReviews(product?.id);
  const addItem = useCartStore((s) => s.addItem);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: wishlist } = useWishlist();
  const toggleWishlist = useWishlistToggle();
  const [qty, setQty] = useState(1);

  if (isLoading) return <ProductDetailSkeleton />;
  if (error || !product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-5xl mb-4">😢</p>
        <h2 className="font-display text-2xl text-gray-700">Product not found</h2>
        <Link to="/products" className="btn-primary mt-6 inline-block">Browse Products</Link>
      </div>
    );
  }

  const isWishlisted = wishlist?.some((w) => w.product.id === product.id);
  const discount = product.discount_price
    ? Math.round(((product.price - product.discount_price) / product.price) * 100)
    : 0;

  function addToCart() {
    const img = product.images?.find((i) => i.is_primary) || product.images?.[0];
    addItem({ id: product.id, name: product.name, price: parseFloat(product.effective_price), image: img?.image, slug: product.slug });
    toast.success("Added to cart!");
  }

  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-xs text-gray-400 mb-6">
        <Link to="/" className="hover:text-blush-500">Home</Link>
        <ChevronRight size={12} />
        <Link to="/products" className="hover:text-blush-500">Shop</Link>
        {product.category && (
          <>
            <ChevronRight size={12} />
            <Link to={`/products?category=${product.category.slug}`} className="hover:text-blush-500">{product.category.name}</Link>
          </>
        )}
        <ChevronRight size={12} />
        <span className="text-gray-600 truncate max-w-[150px]">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-14">
        {/* Gallery */}
        <ImageGallery images={product.images || []} productName={product.name} />

        {/* Info */}
        <div className="space-y-5">
          {product.category && (
            <span className="text-xs text-gray-400 uppercase tracking-widest">{product.category.name}</span>
          )}
          <h1 className="font-display text-2xl sm:text-3xl text-gray-800 leading-tight">{product.name}</h1>

          {/* Rating */}
          {avgRating && (
            <div className="flex items-center gap-2">
              <StarRating rating={Math.round(avgRating)} />
              <span className="text-sm text-gray-500">{avgRating} ({reviews.length} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold text-blush-600">{formatPrice(product.effective_price)}</span>
            {product.discount_price && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
              </>
            )}
          </div>

          {/* Stock */}
          <p className={`text-sm font-medium ${product.is_in_stock ? "text-green-600" : "text-red-500"}`}>
            {product.is_in_stock ? `✓ In Stock (${product.stock_quantity} available)` : "✗ Out of Stock"}
          </p>

          {/* Attributes */}
          <div className="flex flex-wrap gap-2">
            {product.material && <Badge label="Material" value={product.material.replace("_", " ")} />}
            {product.occasion && <Badge label="Occasion" value={product.occasion} />}
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
          )}

          {/* Qty + Cart */}
          {product.is_in_stock && (
            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2 text-gray-600 hover:text-blush-500">−</button>
                <span className="px-3 text-sm font-medium">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock_quantity, qty + 1))} className="px-4 py-2 text-gray-600 hover:text-blush-500">+</button>
              </div>
              <button onClick={addToCart} className="btn-primary flex items-center gap-2 flex-1 justify-center">
                <ShoppingBag size={16} />
                Add to Cart
              </button>
              <button
                onClick={() => {
                  if (!isAuthenticated) { toast.error("Please login to save items."); return; }
                  toggleWishlist.mutate({ productId: product.id, wishlisted: isWishlisted });
                }}
                className={`w-11 h-11 rounded-full border flex items-center justify-center transition ${isWishlisted ? "border-blush-500 text-blush-500" : "border-gray-200 text-gray-400 hover:border-blush-400"}`}
              >
                <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
              </button>
            </div>
          )}

          {/* Care */}
          {product.care_instructions && (
            <details className="text-sm border-t pt-4">
              <summary className="cursor-pointer font-medium text-gray-700">Care Instructions</summary>
              <p className="mt-2 text-gray-500 leading-relaxed">{product.care_instructions}</p>
            </details>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-14">
        <h2 className="font-display text-xl text-gray-800 mb-6">Customer Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-gray-400">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviews.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <StarRating rating={r.rating} size={14} />
                <p className="text-sm text-gray-700 mt-2 leading-relaxed">{r.comment}</p>
                <p className="text-xs text-gray-400 mt-2">— {r.user.first_name} {r.user.last_name}</p>
                {r.is_verified_purchase && (
                  <span className="text-[10px] text-green-600 font-medium">✓ Verified Purchase</span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Badge({ label, value }) {
  return (
    <span className="text-xs bg-parchment text-gray-600 px-3 py-1 rounded-full capitalize">
      {label}: <strong>{value}</strong>
    </span>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid md:grid-cols-2 gap-10 animate-pulse">
      <div className="aspect-square bg-gray-200 rounded-2xl" />
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded w-1/4" />
        <div className="h-8 bg-gray-200 rounded w-3/4" />
        <div className="h-6 bg-gray-200 rounded w-1/3" />
        <div className="h-4 bg-gray-200 rounded w-full" />
        <div className="h-4 bg-gray-200 rounded w-5/6" />
        <div className="h-12 bg-gray-200 rounded-full w-full mt-4" />
      </div>
    </div>
  );
}
