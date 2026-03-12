import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes safely */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/** Format price in BDT */
export function formatPrice(amount) {
  return `৳${Number(amount).toLocaleString("en-BD")}`;
}

/** Truncate long text */
export function truncate(str, maxLen = 80) {
  if (!str) return "";
  return str.length <= maxLen ? str : str.slice(0, maxLen) + "...";
}
