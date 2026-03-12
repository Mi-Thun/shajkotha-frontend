import { Link } from "react-router-dom";
import { Trash2, ShoppingBag } from "lucide-react";
import useCartStore from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal } = useCartStore();
  const total = subtotal();

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
        <ShoppingBag size={56} strokeWidth={1} className="text-gray-300" />
        <h2 className="font-display text-2xl text-gray-600">Your cart is empty</h2>
        <Link to="/products" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display text-2xl text-gray-800 mb-8">Shopping Cart</h1>
      <div className="grid md:grid-cols-3 gap-8">
        {/* Items */}
        <div className="md:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="card flex gap-4 p-4">
              <img
                src={item.image || "/placeholder-product.jpg"}
                alt={item.name}
                className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.slug}`} className="text-sm font-medium text-gray-800 hover:text-blush-500 line-clamp-2">
                  {item.name}
                </Link>
                <p className="text-sm text-blush-500 font-semibold mt-1">{formatPrice(item.price)}</p>
                <div className="flex items-center gap-2 mt-2">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-blush-400">−</button>
                  <span className="text-sm font-medium w-5 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-blush-400">+</button>
                </div>
              </div>
              <div className="flex flex-col items-end justify-between">
                <span className="text-sm font-bold text-gray-800">{formatPrice(item.price * item.quantity)}</span>
                <button onClick={() => removeItem(item.id)} className="text-gray-300 hover:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="card p-5 h-fit space-y-4">
          <h2 className="font-semibold text-gray-800">Order Summary</h2>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Shipping</span>
            <span className="text-green-600">{total >= 999 ? "Free" : formatPrice(60)}</span>
          </div>
          <div className="border-t pt-3 flex justify-between font-semibold text-gray-800">
            <span>Total</span>
            <span>{formatPrice(total >= 999 ? total : total + 60)}</span>
          </div>
          <Link to="/checkout" className="btn-primary block text-center w-full">
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
