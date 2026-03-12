import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { Plus, Pencil, Trash2, X, Upload, ImageIcon, Check } from "lucide-react";
import toast from "react-hot-toast";

const MATERIAL_CHOICES = [
  { value: "gold_plated", label: "Gold Plated" },
  { value: "silver",      label: "Silver" },
  { value: "oxidized",    label: "Oxidized" },
  { value: "pearl",       label: "Pearl" },
  { value: "stone",       label: "Stone" },
  { value: "copper",      label: "Copper" },
  { value: "other",       label: "Other" },
];

const OCCASION_CHOICES = [
  { value: "casual",   label: "Casual" },
  { value: "party",    label: "Party" },
  { value: "bridal",   label: "Bridal" },
  { value: "festive",  label: "Festive" },
  { value: "office",   label: "Office" },
];

function ProductForm({ initial, categories, onClose }) {
  const qc = useQueryClient();
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(initial?.primary_image || null);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initial
      ? {
          ...initial,
          category: initial.category != null ? String(initial.category) : "",
          discount_price: initial.discount_price || "",
        }
      : { material: "gold_plated", occasion: "casual", stock_quantity: 0, is_active: true },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: async (d) => {
      // Clean up empty discount_price
      const payload = { ...d };
      if (!payload.discount_price) delete payload.discount_price;

      // 1. Save product (create or update)
      const resp = initial
        ? await api.patch(`/products/${initial.slug}/`, payload)
        : await api.post("/products/", payload);

      // 2. Upload image if a file was selected
      if (imageFile && resp.data?.slug) {
        const fd = new FormData();
        fd.append("image", imageFile);
        fd.append("is_primary", "true");
        // Use fetch so browser sets multipart boundary automatically
        const token = localStorage.getItem("access_token");
        await fetch(`/api/products/${resp.data.slug}/upload-image/`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
      }
      return resp;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      onClose();
      toast.success(initial ? "Product updated!" : "Product created!");
    },
    onError: (e) => {
      const msg = e.response?.data
        ? Object.values(e.response.data).flat().join(" ")
        : "Save failed.";
      toast.error(msg);
    },
  });

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  return (
    <form onSubmit={handleSubmit((d) => mutate(d))} className="space-y-4">
      {/* Image Upload */}
      <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden bg-white flex-shrink-0">
          {imagePreview ? (
            <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-8 h-8 text-gray-300" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <label className="text-xs font-medium text-gray-600 block mb-1">
            Product Image {initial?.primary_image ? "(replace existing)" : ""}
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="block text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blush-50 file:text-blush-600 hover:file:bg-blush-100 cursor-pointer"
          />
          <p className="text-xs text-gray-400 mt-1.5">JPG, PNG, WEBP · recommended 800×800px</p>
        </div>
      </div>

      {/* Core fields */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Name *</label>
          <input
            {...register("name", { required: "Required" })}
            className="input-field"
            placeholder="e.g. Gold Jhumka Earrings"
          />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="text-xs text-gray-500 mb-1 block">Category *</label>
          <select {...register("category", { required: "Required" })} className="input-field">
            <option value="">— Select Category —</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>{c.name}</option>
            ))}
          </select>
          {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category.message}</p>}
        </div>

        <div>
          <label className="text-xs text-gray-500 mb-1 block">Price (৳) *</label>
          <input
            type="number" step="0.01" min="0"
            {...register("price", { required: "Required" })}
            className="input-field"
          />
          {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price.message}</p>}
        </div>

        <div>
          <label className="text-xs text-gray-500 mb-1 block">Discount Price (৳)</label>
          <input
            type="number" step="0.01" min="0"
            {...register("discount_price")}
            className="input-field"
            placeholder="Leave blank if no discount"
          />
        </div>

        <div>
          <label className="text-xs text-gray-500 mb-1 block">Stock Quantity</label>
          <input type="number" min="0" {...register("stock_quantity")} className="input-field" />
        </div>

        <div>
          <label className="text-xs text-gray-500 mb-1 block">Material</label>
          <select {...register("material")} className="input-field">
            {MATERIAL_CHOICES.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-gray-500 mb-1 block">Occasion</label>
          <select {...register("occasion")} className="input-field">
            <option value="">— Select —</option>
            {OCCASION_CHOICES.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-5 pb-1">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input type="checkbox" {...register("is_featured")} className="accent-blush-500" />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input type="checkbox" {...register("is_new_arrival")} className="accent-blush-500" />
            New Arrival
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input type="checkbox" {...register("is_active")} className="accent-blush-500" defaultChecked />
            Active
          </label>
        </div>
      </div>

      <div>
        <label className="text-xs text-gray-500 mb-1 block">Description</label>
        <textarea
          {...register("description")}
          rows={3}
          className="input-field resize-none"
          placeholder="Describe the product..."
        />
      </div>

      <div>
        <label className="text-xs text-gray-500 mb-1 block">Care Instructions</label>
        <textarea
          {...register("care_instructions")}
          rows={2}
          className="input-field resize-none"
          placeholder="e.g. Store in a cool dry place..."
        />
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="btn-primary text-sm flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          {isPending ? "Saving…" : initial ? "Update Product" : "Create Product"}
        </button>
        <button type="button" onClick={onClose} className="btn-outline text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function ProductsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [search, setSearch] = useState("");

  const { data: catData = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get("/products/categories/").then((r) => r.data.results ?? r.data),
    staleTime: 1000 * 60 * 30,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "products", search],
    queryFn: () =>
      api.get("/products/", { params: { search, page_size: 200 } }).then((r) => r.data.results ?? r.data),
  });

  const { mutate: del } = useMutation({
    mutationFn: (slug) => api.delete(`/products/${slug}/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      toast.success("Product deleted.");
    },
    onError: () => toast.error("Delete failed."),
  });

  const products = Array.isArray(data) ? data : [];
  const categories = Array.isArray(catData) ? catData : [];

  function openCreate() {
    setEditItem(null);
    setShowForm(true);
  }

  function openEdit(p) {
    setEditItem(p);
    setShowForm(true);
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
        <h1 className="text-xl font-bold text-gray-800 flex-1">Products</h1>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field text-sm w-full sm:w-56"
          placeholder="Search products…"
        />
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm flex-shrink-0">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Form panel */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-soft p-6 mb-6 border border-gray-100">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-gray-800 text-lg">
              {editItem ? "Edit Product" : "New Product"}
            </h2>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <ProductForm
            initial={editItem}
            categories={categories}
            onClose={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Products table */}
      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {isLoading ? "Loading…" : `${products.length} products`}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 text-xs border-b bg-gray-50">
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Tags</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-gray-400 animate-pulse">
                    Loading products…
                  </td>
                </tr>
              )}
              {products.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {p.primary_image ? (
                        <img
                          src={p.primary_image}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-gray-100"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                          <ImageIcon className="w-4 h-4 text-gray-300" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-800 line-clamp-1">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.category_name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-700">
                    {formatPrice(p.effective_price)}
                    {p.discount_price && (
                      <span className="ml-1 text-xs text-gray-400 line-through">
                        {formatPrice(p.price)}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      (p.stock_quantity ?? 0) === 0
                        ? "bg-red-100 text-red-600"
                        : (p.stock_quantity ?? 0) < 5
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-green-100 text-green-700"
                    }`}>
                      {p.stock_quantity ?? 0} units
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1 flex-wrap">
                      {p.is_featured && (
                        <span className="text-xs bg-blush-50 text-blush-600 px-1.5 py-0.5 rounded font-medium">
                          Featured
                        </span>
                      )}
                      {p.is_new_arrival && (
                        <span className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">
                          New
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blush-500 hover:bg-blush-50 transition"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${p.name}"? This cannot be undone.`)) del(p.slug);
                        }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-gray-400">
                    No products found. Click "Add Product" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
