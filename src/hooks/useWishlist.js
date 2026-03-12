import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "@/lib/api";
import useAuthStore from "@/store/authStore";

export function useWishlist() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.get("/wishlist/").then((r) => r.data.results ?? r.data),
    enabled: isAuthenticated,
  });
}

export function useWishlistToggle() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useMutation({
    mutationFn: ({ productId, wishlisted }) =>
      wishlisted
        ? api.delete(`/wishlist/${productId}/`)
        : api.post(`/wishlist/${productId}/`),
    onSuccess: (_, { wishlisted }) => {
      queryClient.invalidateQueries(["wishlist"]);
      toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist ♥");
    },
    onError: () => {
      if (!isAuthenticated) toast.error("Please login to save items.");
    },
  });
}
