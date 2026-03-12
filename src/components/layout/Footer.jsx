import { Link } from "react-router-dom";
import { Instagram, Facebook, MessageCircle, Phone, Mail, MapPin, Heart } from "lucide-react";

const SHOP_LINKS = [
  { label: "All Jewelry", to: "/products" },
  { label: "New Arrivals", to: "/products?is_new_arrival=true" },
  { label: "Trending Now", to: "/products?is_featured=true" },
  { label: "Bridal Collection", to: "/products?occasion=bridal" },
];

const HELP_LINKS = [
  { label: "Track Order", to: "/track-order" },
  { label: "My Account", to: "/account" },
  { label: "Wishlist", to: "/wishlist" },
  { label: "Return Policy", to: "#" },
];

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-16">
      {/* Main grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand column */}
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="font-display text-3xl text-blush-400 mb-3">সাজকথা</p>
          <p className="text-sm leading-relaxed mb-6">
            Premium girls' ornaments &amp; jewelry. Crafted to make every occasion
            unforgettable — from everyday elegance to bridal splendor.
          </p>
          {/* Social icons */}
          <div className="flex gap-3 mb-6">
            <a
              href="#"
              aria-label="Instagram"
              className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blush-500 hover:text-white transition-all"
            >
              <Instagram size={16} />
            </a>
            <a
              href="#"
              aria-label="Facebook"
              className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all"
            >
              <Facebook size={16} />
            </a>
            <a
              href="#"
              aria-label="WhatsApp"
              className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-green-600 hover:text-white transition-all"
            >
              <MessageCircle size={16} />
            </a>
          </div>
          {/* Contact */}
          <div className="space-y-2 text-sm text-gray-500">
            <a href="tel:+8801700000000" className="flex items-center gap-2 hover:text-blush-400 transition-colors">
              <Phone size={14} /> +880 1700-000000
            </a>
            <a href="mailto:hello@shajkotha.com" className="flex items-center gap-2 hover:text-blush-400 transition-colors">
              <Mail size={14} /> hello@shajkotha.com
            </a>
            <p className="flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 flex-shrink-0" /> Dhaka, Bangladesh
            </p>
          </div>
        </div>

        {/* Shop links */}
        <div>
          <h3 className="text-xs font-semibold text-gray-200 uppercase tracking-widest mb-4">Shop</h3>
          <ul className="space-y-3">
            {SHOP_LINKS.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="text-sm hover:text-blush-400 transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Help links */}
        <div>
          <h3 className="text-xs font-semibold text-gray-200 uppercase tracking-widest mb-4">Help</h3>
          <ul className="space-y-3">
            {HELP_LINKS.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="text-sm hover:text-blush-400 transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Payment & Delivery */}
        <div>
          <h3 className="text-xs font-semibold text-gray-200 uppercase tracking-widest mb-4">We Accept</h3>
          <div className="flex flex-wrap gap-2 mb-6">
            {["bKash", "Nagad", "Rocket", "Visa", "Mastercard", "COD"].map((m) => (
              <span
                key={m}
                className="text-xs bg-gray-800 border border-gray-700 px-2.5 py-1 rounded-md text-gray-400"
              >
                {m}
              </span>
            ))}
          </div>
          <h3 className="text-xs font-semibold text-gray-200 uppercase tracking-widest mb-2">Delivery</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Free delivery on orders above ৳999.<br />
            Cash on Delivery available nationwide.
          </p>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-600">
            © {new Date().getFullYear()} Shajkotha (সাজকথা). All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-600">
            <a href="#" className="hover:text-gray-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-400 transition-colors">Terms of Service</a>
            <span className="flex items-center gap-1">
              Made with <Heart size={11} className="text-blush-400 fill-blush-400 mx-0.5" /> in Bangladesh
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
