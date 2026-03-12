import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import useCartStore from "@/store/cartStore";
import useAuthStore from "@/store/authStore";
import { useWishlist, useWishlistToggle } from "@/hooks/useWishlist";
import toast from "react-hot-toast";

export default function ProductCard({ product }) {
  const [hovered, setHovered] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: wishlist } = useWishlist();
  const toggleWishlist = useWishlistToggle();

  const isWishlisted = wishlist?.some((w) => w.product.id === product.id);
  const images = product.images || [];
  const primaryImg = images.find((i) => i.is_primary) || images[0];
  const secondaryImg = images.find((i) => !i.is_primary) || images[1];

  function handleAddToCart(e) {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name,
      price: parseFloat(product.effective_price),
      image: primaryImg?.image || product.primary_image,
      slug: product.slug,
    });
    toast.success("Added to cart!");
  }

  function handleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error("Please login to save items.");
      return;
    }
    toggleWishlist.mutate({ productId: product.id, wishlisted: isWishlisted });
  }

  const imgSrc = hovered && (secondaryImg?.image || product.secondary_image)
    ? (secondaryImg?.image || product.secondary_image)
    : (primaryImg?.image || product.primary_image || "/placeholder-product.jpg");
  const discount = product.discount_price
    ? Math.round(((product.price - product.discount_price) / product.price) * 100)
    : 0;

  return (
    <Link
      to={`/products/${product.slug}`}
      className="card group relative flex flex-col cursor-pointer hover:shadow-md transition-shadow duration-200"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div className="relative overflow-hidden bg-gray-50 aspect-square">
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => { e.target.src = "/placeholder-product.jpg"; }}
        />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.is_new_arrival && (
            <span className="bg-blush-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">NEW</span>
          )}
          {discount > 0 && (
            <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              -{discount}%
            </span>
          )}
          {!product.is_in_stock && (
            <span className="bg-gray-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">SOLD OUT</span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          className={cn(
            "absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow transition-all",
            "opacity-0 group-hover:opacity-100",
            isWishlisted ? "text-blush-500" : "text-gray-400 hover:text-blush-500"
          )}
          aria-label="Wishlist"
        >
          <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        {/* Add to Cart overlay */}
        {product.is_in_stock && (
          <button
            onClick={handleAddToCart}
            className="absolute bottom-0 inset-x-0 bg-blush-500 text-white text-sm font-medium py-2.5 flex items-center justify-center gap-2
              translate-y-full group-hover:translate-y-0 transition-transform duration-200"
          >
            <ShoppingBag size={15} />
            Add to Cart
          </button>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        {product.category_name && (
          <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-0.5">{product.category_name}</p>
        )}
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 leading-snug">{product.name}</h3>

        {/* Rating */}
        {product.average_rating && (
          <div className="flex items-center gap-1 mt-1">
            <Star size={11} className="text-gold-400 fill-gold-400" />
            <span className="text-xs text-gray-500">{product.average_rating} ({product.review_count})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-sm font-bold text-blush-600">{formatPrice(product.effective_price)}</span>
          {product.discount_price && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
