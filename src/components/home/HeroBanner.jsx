import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const SLIDES = [
  {
    id: 1,
    title: "Eid Special Collection",
    subtitle: "Adorn yourself with timeless elegance",
    cta: "Shop Now",
    to: "/products?occasion=festive",
    bg: "from-blush-100 to-rose-50",
    accent: "text-blush-600",
    image: "/banners/eid-banner.jpg",
  },
  {
    id: 2,
    title: "Bridal Jewelry",
    subtitle: "Make your special day unforgettable",
    cta: "Explore Bridal",
    to: "/products?occasion=bridal",
    bg: "from-gold-100 to-amber-50",
    accent: "text-gold-600",
    image: "/banners/bridal-banner.jpg",
  },
  {
    id: 3,
    title: "New Arrivals",
    subtitle: "Fresh designs, just for you",
    cta: "View New Arrivals",
    to: "/products?is_new_arrival=true",
    bg: "from-purple-50 to-pink-50",
    accent: "text-purple-600",
    image: "/banners/new-arrivals-banner.jpg",
  },
];

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((c) => (c + 1) % SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const prev = () => setCurrent((c) => (c - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setCurrent((c) => (c + 1) % SLIDES.length);

  const slide = SLIDES[current];

  return (
    <section className={cn("relative overflow-hidden bg-gradient-to-r min-h-[340px] md:min-h-[480px] flex items-center", slide.bg)}>
      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 w-full grid md:grid-cols-2 items-center gap-8 py-12">
        <div className="space-y-4 text-center md:text-left">
          <span className={cn("text-xs font-semibold uppercase tracking-widest", slide.accent)}>
            Shajkotha Exclusive
          </span>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 leading-tight">
            {slide.title}
          </h1>
          <p className="text-gray-500 text-base md:text-lg">{slide.subtitle}</p>
          <Link to={slide.to} className="btn-primary inline-block mt-2">
            {slide.cta}
          </Link>
        </div>
        <div className="flex justify-center">
          <img
            src={slide.image}
            alt={slide.title}
            className="w-64 h-64 md:w-80 md:h-80 object-cover rounded-3xl shadow-xl"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        </div>
      </div>

      {/* Arrows */}
      <button
        onClick={prev}
        className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white rounded-full p-2 shadow transition"
        aria-label="Previous"
      >
        <ChevronLeft size={20} className="text-gray-700" />
      </button>
      <button
        onClick={next}
        className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white rounded-full p-2 shadow transition"
        aria-label="Next"
      >
        <ChevronRight size={20} className="text-gray-700" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={cn(
              "w-2 h-2 rounded-full transition-all",
              i === current ? "bg-blush-500 w-5" : "bg-blush-300"
            )}
          />
        ))}
      </div>
    </section>
  );
}
