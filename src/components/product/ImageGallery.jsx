import { useState } from "react";
import { ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ImageGallery({ images = [], productName }) {
  const [selected, setSelected] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const current = images[selected];

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  }

  if (!images.length) {
    return (
      <div className="aspect-square bg-gray-100 rounded-2xl flex items-center justify-center">
        <span className="text-6xl">💎</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col-reverse md:flex-row gap-3">
      {/* Thumbnails */}
      <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto md:max-h-[500px]">
        {images.map((img, i) => (
          <button
            key={img.id}
            onClick={() => setSelected(i)}
            className={cn(
              "w-14 h-14 md:w-16 md:h-16 flex-shrink-0 rounded-xl overflow-hidden border-2 transition",
              i === selected ? "border-blush-400" : "border-transparent hover:border-blush-200"
            )}
          >
            <img
              src={img.image}
              alt={img.alt_text || `${productName} ${i + 1}`}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>

      {/* Main image with zoom */}
      <div className="flex-1">
        <div
          className="relative aspect-square bg-gray-50 rounded-2xl overflow-hidden cursor-zoom-in"
          onMouseEnter={() => setZoomed(true)}
          onMouseLeave={() => setZoomed(false)}
          onMouseMove={handleMouseMove}
        >
          <img
            src={current?.image}
            alt={current?.alt_text || productName}
            className={cn(
              "w-full h-full object-cover transition-transform duration-200",
              zoomed ? "scale-[2]" : "scale-100"
            )}
            style={zoomed ? { transformOrigin: `${mousePos.x}% ${mousePos.y}%` } : {}}
          />
          {!zoomed && (
            <div className="absolute bottom-3 right-3 bg-white/80 rounded-full px-2 py-1 flex items-center gap-1 text-xs text-gray-500">
              <ZoomIn size={12} />
              Hover to zoom
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
