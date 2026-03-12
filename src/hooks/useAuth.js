import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "@/lib/api";
import useAuthStore from "@/store/authStore";

export function useLogin() {
  const setUser = useAuthStore((s) => s.setUser);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ email, password }) => api.post("/auth/login/", { email, password }),
    onSuccess: ({ data }) => {
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);
      setUser(data.user);
      queryClient.invalidateQueries(["wishlist"]);
      toast.success(`Welcome back, ${data.user.first_name}!`);
      navigate("/");
    },
    onError: (err) => {
      toast.error(err.response?.data?.detail || "Login failed.");
    },
  });
}

export function useRegister() {
  const setUser = useAuthStore((s) => s.setUser);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data) => api.post("/auth/register/", data),
    onSuccess: ({ data }) => {
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);
      setUser(data.user);
      toast.success("Account created! Welcome to Shajkotha.");
      navigate("/");
    },
    onError: (err) => {
      const errors = err.response?.data;
      const msg = errors ? Object.values(errors).flat().join(" ") : "Registration failed.";
      toast.error(msg);
    },
  });
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return () => {
    logout();
    queryClient.clear();
    navigate("/");
    toast.success("Logged out.");
  };
}
