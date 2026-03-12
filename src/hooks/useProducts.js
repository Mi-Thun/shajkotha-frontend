import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export function useProducts(params = {}) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => api.get("/products/", { params }).then((r) => r.data),
  });
}

export function useProduct(slug) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: () => api.get(`/products/${slug}/`).then((r) => r.data),
    enabled: !!slug,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get("/products/categories/").then((r) => r.data.results ?? r.data),
    staleTime: 1000 * 60 * 30,
  });
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ["products", "featured"],
    queryFn: () => api.get("/products/featured/").then((r) => r.data.results ?? r.data),
  });
}

export function useNewArrivals() {
  return useQuery({
    queryKey: ["products", "new-arrivals"],
    queryFn: () => api.get("/products/new-arrivals/").then((r) => r.data.results ?? r.data),
  });
}

export function useProductsByCategory(slug) {
  return useQuery({
    queryKey: ["products", "category", slug],
    queryFn: () =>
      api.get("/products/", { params: { category: slug, limit: 12 } }).then((r) => r.data.results ?? r.data),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });
}

export function useProductReviews(productId) {
  return useQuery({
    queryKey: ["reviews", productId],
    queryFn: () => api.get("/reviews/", { params: { product: productId } }).then((r) => r.data.results ?? r.data),
    enabled: !!productId,
  });
}
