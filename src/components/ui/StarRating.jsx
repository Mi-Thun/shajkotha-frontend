import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function StarRating({ rating, max = 5, size = 16, interactive = false, onChange }) {
  return (
    <div className="flex gap-0.5">
      {[...Array(max)].map((_, i) => (
        <Star
          key={i}
          size={size}
          onClick={() => interactive && onChange?.(i + 1)}
          className={cn(
            i < rating ? "text-gold-400 fill-gold-400" : "text-gray-300",
            interactive && "cursor-pointer hover:text-gold-400"
          )}
        />
      ))}
    </div>
  );
}
