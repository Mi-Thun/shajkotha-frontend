import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { useWishlist, useWishlistToggle } from "@/hooks/useWishlist";
import useCartStore from "@/store/cartStore";
import useAuthStore from "@/store/authStore";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

export default function WishlistPage() {
  const { isAuthenticated } = useAuthStore();
  const { data: wishlist, isLoading } = useWishlist();
  const { mutate: toggleWishlist } = useWishlistToggle();
  const addItem = useCartStore((s) => s.addItem);

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <Heart className="w-12 h-12 text-blush-300 mx-auto mb-4" />
        <h2 className="font-display text-xl text-gray-700 mb-2">Log in to see your wishlist</h2>
        <p className="text-gray-500 text-sm mb-6">Save your favourite pieces to come back to them anytime.</p>
        <Link to="/login" className="btn-primary">Sign In</Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-gray-100 animate-pulse aspect-[3/4]" />
          ))}
        </div>
      </div>
    );
  }

  const items = wishlist || [];

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <Heart className="w-12 h-12 text-blush-200 mx-auto mb-4" />
        <h2 className="font-display text-xl text-gray-700 mb-2">Your wishlist is empty</h2>
        <p className="text-gray-500 text-sm mb-6">Browse our collection and save your favourite jewellery.</p>
        <Link to="/products" className="btn-primary">Shop Now</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display text-2xl text-gray-800 mb-8">My Wishlist ({items.length})</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((w) => {
          const p = w.product_detail || w;
          const price = parseFloat(p.discount_price || p.price);
          const hasDiscount = p.discount_price && parseFloat(p.discount_price) < parseFloat(p.price);
          const image = p.primary_image || (p.images?.[0]?.image) || null;
          return (
            <div key={w.id} className="group relative bg-white rounded-2xl shadow-soft overflow-hidden">
              <Link to={`/products/${p.slug}`} className="block aspect-square overflow-hidden">
                {image ? (
                  <img src={image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full bg-cream flex items-center justify-center text-3xl">💍</div>
                )}
              </Link>
              <button
                onClick={() => toggleWishlist(p, { onSuccess: () => toast.success("Removed from wishlist") })}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white shadow flex items-center justify-center text-red-400 hover:text-red-500 transition"
              >
                <Heart className="w-4 h-4 fill-current" />
              </button>
              <div className="p-3">
                <Link to={`/products/${p.slug}`} className="text-sm font-medium text-gray-800 line-clamp-2 hover:text-blush-500 transition">{p.name}</Link>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-bold text-gray-800 text-sm">{formatPrice(price)}</span>
                  {hasDiscount && <span className="text-xs text-gray-400 line-through">{formatPrice(p.price)}</span>}
                </div>
                <button
                  onClick={() => { addItem({ id: p.id, name: p.name, price, image }); toast.success("Added to cart"); }}
                  className="mt-2 w-full flex items-center justify-center gap-1.5 bg-blush-50 hover:bg-blush-100 text-blush-600 text-xs font-semibold py-2 rounded-xl transition"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
