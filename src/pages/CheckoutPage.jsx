import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import useCartStore from "@/store/cartStore";
import useAuthStore from "@/store/authStore";
import { formatPrice } from "@/lib/utils";
import { usePlaceOrder, useAddresses } from "@/hooks/useOrders";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { MapPin, CheckCircle, Plus } from "lucide-react";

const schema = z.object({
  full_name: z.string().min(2),
  phone: z.string().min(10),
  street: z.string().min(5),
  city: z.string().min(2),
  district: z.string().optional(),
  postal_code: z.string().optional(),
  guest_email: z.string().email().optional().or(z.literal("")),
  notes: z.string().optional(),
  payment_method: z.enum(["cod", "bkash", "nagad", "rocket", "sslcommerz"]),
  promo_code: z.string().optional(),
});

const PAYMENT_METHODS = [
  { value: "cod", label: "Cash on Delivery", icon: "💵" },
  { value: "bkash", label: "bKash", icon: "📱" },
  { value: "nagad", label: "Nagad", icon: "📱" },
  { value: "rocket", label: "Rocket", icon: "🚀" },
  { value: "sslcommerz", label: "Card (SSLCommerz)", icon: "💳" },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const { mutateAsync: placeOrder, isPending } = usePlaceOrder();
  const [promoResult, setPromoResult] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const sub = subtotal();
  const shipping = sub >= 999 ? 0 : 60;
  const discount = promoResult ? parseFloat(promoResult.discount_amount) : 0;
  const total = sub + shipping - discount;

  const { data: addressData } = useAddresses({ enabled: isAuthenticated });
  const savedAddresses = Array.isArray(addressData) ? addressData : addressData?.results || [];
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { payment_method: "cod" },
  });

  // Pre-select the default address on first load
  useEffect(() => {
    if (!savedAddresses.length || selectedAddressId !== null) return;
    const def = savedAddresses.find((a) => a.is_default) || savedAddresses[0];
    setSelectedAddressId(def.id);
  }, [savedAddresses]);

  // Fill form when an address is selected; clear when "new" is chosen
  useEffect(() => {
    if (selectedAddressId === 0) {
      ["full_name", "phone", "street", "city", "district", "postal_code"].forEach((f) => setValue(f, ""));
      return;
    }
    const addr = savedAddresses.find((a) => a.id === selectedAddressId);
    if (!addr) return;
    setValue("full_name", addr.full_name || "");
    setValue("phone", addr.phone || "");
    setValue("street", addr.street || "");
    setValue("city", addr.city || "");
    setValue("district", addr.district || "");
    setValue("postal_code", addr.postal_code || "");
  }, [selectedAddressId]);

  const promoCode = watch("promo_code");

  async function applyPromo() {
    if (!promoCode) return;
    setPromoLoading(true);
    try {
      const { data } = await api.post("/promotions/validate/", { code: promoCode, order_amount: sub });
      setPromoResult(data);
      toast.success(`Promo applied! You save ${formatPrice(data.discount_amount)}`);
    } catch (e) {
      setPromoResult(null);
      toast.error(e.response?.data?.detail || "Invalid promo code.");
    } finally {
      setPromoLoading(false);
    }
  }

  async function onSubmit(formData) {
    if (items.length === 0) { toast.error("Your cart is empty."); return; }
    const orderPayload = {
      shipping_full_name: formData.full_name,
      shipping_phone: formData.phone,
      shipping_street: formData.street,
      shipping_city: formData.city,
      shipping_district: formData.district || "",
      shipping_postal_code: formData.postal_code || "",
      guest_email: formData.guest_email || "",
      notes: formData.notes || "",
      shipping_charge: shipping,
      discount_amount: discount,
      total_amount: total,
      items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
    };
    try {
      const { data: order } = await placeOrder(orderPayload);
      await api.post("/payments/initiate/", { order_id: order.id, payment_method: formData.payment_method });
      navigate(`/order-confirmation/${order.id}`);
    } catch (e) {
      toast.error("Failed to place order. Please try again.");
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display text-2xl text-gray-800 mb-8">Checkout</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid md:grid-cols-3 gap-8">
          {/* Left: Shipping + Payment */}
          <div className="md:col-span-2 space-y-6">
            {/* Shipping */}
            <div className="card p-6">
              <h2 className="font-semibold text-gray-800 mb-4">Delivery Information</h2>

              {/* Saved address picker (authenticated users only) */}
              {isAuthenticated && savedAddresses.length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Saved Addresses</p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {savedAddresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setSelectedAddressId(a.id)}
                        className={`text-left p-3 rounded-xl border transition ${
                          selectedAddressId === a.id
                            ? "border-blush-400 bg-blush-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-blush-400 mt-0.5 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-gray-800 truncate">{a.full_name || "—"}</p>
                            <p className="text-xs text-gray-500 mt-0.5 truncate">{a.street}, {a.city}{a.district ? `, ${a.district}` : ""}</p>
                            {a.is_default && (
                              <span className="text-xs text-blush-500">Default</span>
                            )}
                          </div>
                          {selectedAddressId === a.id && (
                            <CheckCircle className="w-3.5 h-3.5 text-blush-500 flex-shrink-0 mt-0.5" />
                          )}
                        </div>
                      </button>
                    ))}
                    {/* Option to enter a completely new address */}
                    <button
                      type="button"
                      onClick={() => setSelectedAddressId(0)}
                      className={`text-left p-3 rounded-xl border border-dashed transition ${
                        selectedAddressId === 0
                          ? "border-blush-400 bg-blush-50"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-gray-500">
                        <Plus className="w-3.5 h-3.5" />
                        <span className="text-xs font-medium">Enter a new address</span>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs text-gray-500 mb-1 block">Full Name *</label>
                  <input {...register("full_name")} className="input-field" placeholder="Fatema Akter" />
                  {errors.full_name && <p className="text-xs text-red-500 mt-1">Required</p>}
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Phone *</label>
                  <input {...register("phone")} className="input-field" placeholder="01XXXXXXXXX" />
                  {errors.phone && <p className="text-xs text-red-500 mt-1">Required</p>}
                </div>
                {!isAuthenticated && (
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Email (for order updates)</label>
                    <input {...register("guest_email")} type="email" className="input-field" placeholder="you@example.com" />
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="text-xs text-gray-500 mb-1 block">Street Address *</label>
                  <input {...register("street")} className="input-field" placeholder="House #, Road #, Area" />
                  {errors.street && <p className="text-xs text-red-500 mt-1">Required</p>}
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">City *</label>
                  <input {...register("city")} className="input-field" placeholder="Dhaka" />
                  {errors.city && <p className="text-xs text-red-500 mt-1">Required</p>}
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">District</label>
                  <input {...register("district")} className="input-field" placeholder="Dhaka" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Order Notes</label>
                  <input {...register("notes")} className="input-field" placeholder="Delivery instructions…" />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="card p-6">
              <h2 className="font-semibold text-gray-800 mb-4">Payment Method</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PAYMENT_METHODS.map((m) => (
                  <label key={m.value} className="flex items-center gap-3 border border-gray-200 rounded-xl p-3 cursor-pointer has-[:checked]:border-blush-400 has-[:checked]:bg-blush-50 transition">
                    <input type="radio" value={m.value} {...register("payment_method")} className="accent-blush-500" />
                    <span className="text-lg">{m.icon}</span>
                    <span className="text-sm font-medium text-gray-700">{m.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Summary */}
          <div className="space-y-4">
            <div className="card p-5 space-y-3">
              <h2 className="font-semibold text-gray-800">Order Summary</h2>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {items.map((i) => (
                  <div key={i.id} className="flex justify-between text-xs text-gray-600">
                    <span className="truncate mr-2">{i.name} × {i.quantity}</span>
                    <span className="flex-shrink-0">{formatPrice(i.price * i.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-2 space-y-1.5">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span><span>{formatPrice(sub)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? "text-green-600" : ""}>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Promo ({promoResult?.code})</span><span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-gray-800 pt-1 border-t">
                  <span>Total</span><span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            {/* Promo */}
            <div className="card p-4">
              <label className="text-xs text-gray-500 mb-2 block">Promo Code</label>
              <div className="flex gap-2">
                <input {...register("promo_code")} className="input-field flex-1 text-sm" placeholder="Enter code" />
                <button type="button" onClick={applyPromo} disabled={promoLoading} className="btn-outline text-sm px-3 py-2">
                  {promoLoading ? "…" : "Apply"}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isPending} className="btn-primary w-full text-center">
              {isPending ? "Placing Order…" : `Place Order • ${formatPrice(total)}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
