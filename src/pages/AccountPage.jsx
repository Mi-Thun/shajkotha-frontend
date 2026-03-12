import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import useAuthStore from "@/store/authStore";
import { useOrders, useAddresses } from "@/hooks/useOrders";
import { useLogout } from "@/hooks/useAuth";
import { formatPrice } from "@/lib/utils";
import { User, Package, MapPin, LogOut, Plus, Trash2, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-purple-100 text-purple-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const profileSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  phone: z.string().optional(),
});

const addressSchema = z.object({
  label: z.string().optional(),
  street: z.string().min(3),
  city: z.string().min(2),
  district: z.string().optional(),
  postal_code: z.string().optional(),
  is_default: z.boolean().optional(),
});

function ProfileTab() {
  const { user, setUser } = useAuthStore();
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { first_name: user?.first_name || "", last_name: user?.last_name || "", phone: user?.phone || "" },
  });
  const { mutate, isPending } = useMutation({
    mutationFn: (d) => api.patch("/auth/me/", d).then((r) => r.data),
    onSuccess: (data) => { setUser(data); toast.success("Profile updated!"); },
    onError: () => toast.error("Update failed."),
  });
  return (
    <form onSubmit={handleSubmit((d) => mutate(d))} className="max-w-md space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">First Name</label>
          <input {...register("first_name")} className="input-field" />
          {errors.first_name && <p className="text-xs text-red-500 mt-1">Required</p>}
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Last Name</label>
          <input {...register("last_name")} className="input-field" />
        </div>
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">Email</label>
        <input value={user?.email || ""} disabled className="input-field opacity-60 cursor-not-allowed" />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">Phone</label>
        <input {...register("phone")} className="input-field" placeholder="01XXXXXXXXX" />
      </div>
      <button type="submit" disabled={isPending || !isDirty} className="btn-primary">{isPending ? "Saving…" : "Save Changes"}</button>
    </form>
  );
}

function OrdersTab() {
  const { data: orders, isLoading } = useOrders();
  if (isLoading) return <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 animate-pulse rounded-xl" />)}</div>;
  if (!orders?.length) return <p className="text-gray-500 text-sm">No orders yet. <Link to="/products" className="text-blush-500 underline">Start shopping!</Link></p>;
  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <Link key={o.id} to={`/order-confirmation/${o.id}`} className="block card p-4 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-800 text-sm">Order #{o.id}</p>
              <p className="text-xs text-gray-500">{o.items?.length || 0} item{(o.items?.length || 0) !== 1 ? "s" : ""} • {formatPrice(o.total_amount)}</p>
            </div>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[o.status] || "bg-gray-100 text-gray-600"}`}>{o.status}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}

function AddressesTab() {
  const qc = useQueryClient();
  const { data: addresses, isLoading } = useAddresses();
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(addressSchema) });
  const { mutate: add, isPending } = useMutation({
    mutationFn: (d) => api.post("/auth/addresses/", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["addresses"] }); setShowForm(false); reset(); toast.success("Address added!"); },
    onError: () => toast.error("Failed to add address."),
  });
  const { mutate: remove } = useMutation({
    mutationFn: (id) => api.delete(`/auth/addresses/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
  });
  const { mutate: setDefault } = useMutation({
    mutationFn: (id) => api.post(`/auth/addresses/${id}/set-default/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
  });

  if (isLoading) return <div className="h-24 bg-gray-100 animate-pulse rounded-xl" />;

  return (
    <div className="space-y-4">
      {addresses?.map((a) => (
        <div key={a.id} className={`card p-4 flex items-start justify-between gap-4 ${a.is_default ? "border-blush-300" : ""}`}>
          <div>
            {a.label && <p className="text-xs font-semibold text-blush-500 mb-1 uppercase">{a.label}</p>}
            <p className="text-sm text-gray-700">{a.street}, {a.city}{a.district ? `, ${a.district}` : ""}</p>
            {a.is_default && <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Default</p>}
          </div>
          <div className="flex gap-2 flex-shrink-0">
            {!a.is_default && (
              <button onClick={() => setDefault(a.id)} className="text-xs text-blush-500 hover:underline">Set Default</button>
            )}
            <button onClick={() => remove(a.id)} className="text-gray-400 hover:text-red-500 transition"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
      ))}
      {showForm ? (
        <form onSubmit={handleSubmit((d) => add(d))} className="card p-4 space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Label (e.g. Home)</label>
              <input {...register("label")} className="input-field" placeholder="Home" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Street *</label>
              <input {...register("street")} className="input-field" />
              {errors.street && <p className="text-xs text-red-500 mt-1">Required</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">City *</label>
              <input {...register("city")} className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">District</label>
              <input {...register("district")} className="input-field" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input type="checkbox" {...register("is_default")} className="accent-blush-500" />
            Set as default
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={isPending} className="btn-primary text-sm">{isPending ? "Adding…" : "Add Address"}</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline text-sm">Cancel</button>
          </div>
        </form>
      ) : (
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 text-sm text-blush-500 font-medium hover:text-blush-600 transition">
          <Plus className="w-4 h-4" /> Add New Address
        </button>
      )}
    </div>
  );
}

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "addresses", label: "Addresses", icon: MapPin },
];

export default function AccountPage() {
  const { user, isAuthenticated } = useAuthStore();
  const { mutate: logout } = useLogout();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");

  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl text-gray-800">My Account</h1>
          <p className="text-gray-500 text-sm mt-1 capitalize">{user?.first_name} {user?.last_name}</p>
        </div>
        <button onClick={logout} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-2xl p-1 mb-6 max-w-sm">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-sm font-medium transition ${
                activeTab === t.id ? "bg-white shadow text-gray-800" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "profile" && <ProfileTab />}
      {activeTab === "orders" && <OrdersTab />}
      {activeTab === "addresses" && <AddressesTab />}
    </div>
  );
}
