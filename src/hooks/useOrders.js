import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "@/lib/api";
import useCartStore from "@/store/cartStore";

export function usePlaceOrder() {
  const clearCart = useCartStore((s) => s.clearCart);

  return useMutation({
    mutationFn: (orderData) => api.post("/orders/", orderData).then((r) => r.data),
    onSuccess: () => {
      clearCart();
    },
    onError: (err) => {
      toast.error(err.response?.data?.detail || "Failed to place order.");
    },
  });
}

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: () => api.get("/orders/").then((r) => r.data),
  });
}

export function useAddresses(options = {}) {
  return useQuery({
    queryKey: ["addresses"],
    queryFn: () => api.get("/auth/addresses/").then((r) => r.data),
    ...options,
  });
}
