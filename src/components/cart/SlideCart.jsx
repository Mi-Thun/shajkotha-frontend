import { useEffect } from "react";
import { Link } from "react-router-dom";
import { X, Trash2, ShoppingBag } from "lucide-react";
import useCartStore from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";

export default function SlideCart({ open, onClose }) {
  const { items, removeItem, updateQuantity, subtotal } = useCartStore();

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white z-50 flex flex-col shadow-2xl
          transform transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <ShoppingBag size={20} className="text-blush-500" />
            Your Cart
            {items.length > 0 && (
              <span className="text-sm font-normal text-gray-400">({items.length} items)</span>
            )}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <X size={22} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
              <ShoppingBag size={48} strokeWidth={1} />
              <p className="text-sm">Your cart is empty.</p>
              <button onClick={onClose} className="btn-outline text-sm mt-2">Continue Shopping</button>
            </div>
          ) : (
            items.map((item) => (
              <CartItem key={item.id} item={item} onRemove={removeItem} onUpdate={updateQuantity} />
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t px-5 py-5 space-y-3 bg-parchment">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span className="font-semibold text-gray-900">{formatPrice(subtotal())}</span>
            </div>
            <p className="text-xs text-gray-400">Shipping & discounts calculated at checkout.</p>
            <Link
              to="/checkout"
              onClick={onClose}
              className="btn-primary w-full text-center block"
            >
              Proceed to Checkout
            </Link>
            <Link to="/cart" onClick={onClose} className="btn-outline w-full text-center block text-sm">
              View Full Cart
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}

function CartItem({ item, onRemove, onUpdate }) {
  return (
    <div className="flex gap-3">
      <img
        src={item.image || "/placeholder-product.jpg"}
        alt={item.name}
        className="w-16 h-16 object-cover rounded-xl flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
        <p className="text-sm text-blush-500 font-semibold">{formatPrice(item.price)}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <button
            onClick={() => onUpdate(item.id, item.quantity - 1)}
            className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:border-blush-400"
          >
            −
          </button>
          <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
          <button
            onClick={() => onUpdate(item.id, item.quantity + 1)}
            className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:border-blush-400"
          >
            +
          </button>
        </div>
      </div>
      <button
        onClick={() => onRemove(item.id)}
        className="text-gray-300 hover:text-red-400 transition-colors self-start mt-1"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
