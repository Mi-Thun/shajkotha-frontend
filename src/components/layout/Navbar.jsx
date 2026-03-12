import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBag, Heart, User, Search, Menu, X, ChevronDown } from "lucide-react";
import useCartStore from "@/store/cartStore";
import useAuthStore from "@/store/authStore";
import { useLogout } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/products" },
  { label: "New Arrivals", to: "/products?is_new_arrival=true" },
  { label: "Trending", to: "/products?is_featured=true" },
];

export default function Navbar({ onCartOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const items = useCartStore((s) => s.items);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const { user, isAuthenticated } = useAuthStore();
  const logout = useLogout();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 bg-white transition-all duration-300",
        scrolled ? "shadow-md" : "border-b border-gray-100"
      )}
    >
      {/* Announcement Bar */}
      {announcementVisible && (
        <div className="bg-blush-500 text-white text-xs py-2 px-4 text-center relative">
          <span>
            ✨ Free delivery on orders above ৳999 &nbsp;·&nbsp; Use code{" "}
            <strong>WELCOME10</strong> for 10% off your first order
          </span>
          <button
            onClick={() => setAnnouncementVisible(false)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Nav Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center h-16 gap-4">
        {/* Logo */}
        <Link to="/" className="flex-shrink-0 flex items-center gap-2.5 group">
          <span className="font-display text-2xl text-blush-500 tracking-tight group-hover:text-blush-600 transition-colors">
            সাজকথা
          </span>
          <span className="hidden sm:inline text-[10px] text-gray-400 font-medium tracking-widest uppercase leading-none border-l border-gray-200 pl-2.5 pt-0.5">
            Jewelry
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 ml-6 flex-1">
          {NAV_LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "text-blush-500 bg-blush-50"
                    : "text-gray-600 hover:text-blush-500 hover:bg-blush-50/60"
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        {/* Action Icons */}
        <div className="flex items-center gap-1 ml-auto">
          {/* Search */}
          {searchOpen ? (
            <form
              onSubmit={handleSearch}
              className="flex items-center bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5"
            >
              <input
                ref={searchRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search jewelry..."
                className="bg-transparent outline-none text-sm w-36 sm:w-48"
              />
              <button type="submit" className="text-blush-500 ml-1">
                <Search size={16} />
              </button>
              <button
                type="button"
                onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                className="ml-1 text-gray-400 hover:text-gray-600"
              >
                <X size={15} />
              </button>
            </form>
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-full text-gray-500 hover:text-blush-500 hover:bg-blush-50 transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>
          )}

          {/* Wishlist */}
          {isAuthenticated && (
            <Link
              to="/wishlist"
              className="p-2 rounded-full text-gray-500 hover:text-blush-500 hover:bg-blush-50 transition-colors"
              aria-label="Wishlist"
            >
              <Heart size={20} />
            </Link>
          )}

          {/* Account */}
          {isAuthenticated ? (
            <div className="relative group hidden md:block">
              <button className="flex items-center gap-1 p-2 rounded-full text-gray-500 hover:text-blush-500 hover:bg-blush-50 transition-colors">
                <User size={20} />
                <span className="hidden lg:inline text-sm font-medium ml-0.5">{user?.first_name}</span>
                <ChevronDown size={13} className="hidden lg:inline text-gray-400" />
              </button>
              <div className="absolute right-0 top-full mt-1.5 w-48 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 py-1 z-50">
                <div className="px-4 py-2.5 border-b border-gray-50">
                  <p className="text-xs font-semibold text-gray-800">{user?.first_name} {user?.last_name}</p>
                  <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
                </div>
                <Link to="/account" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blush-50">
                  My Account
                </Link>
                <Link to="/account" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blush-50">
                  My Orders
                </Link>
                {user?.role === "admin" && (
                  <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-blush-600 font-medium hover:bg-blush-50">
                    Admin Panel
                  </Link>
                )}
                <div className="border-t border-gray-50 mt-1 pt-1">
                  <button
                    onClick={logout}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-gray-500 hover:bg-blush-50"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-blush-200 text-sm text-blush-600 hover:bg-blush-50 transition-colors font-medium"
            >
              <User size={16} />
              Login
            </Link>
          )}

          {/* Cart */}
          <button
            onClick={onCartOpen}
            className="relative p-2 rounded-full text-gray-500 hover:text-blush-500 hover:bg-blush-50 transition-colors"
            aria-label="Cart"
          >
            <ShoppingBag size={22} />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-blush-500 text-white text-[10px] font-bold min-w-[18px] min-h-[18px] rounded-full flex items-center justify-center px-1 leading-none">
                {totalItems}
              </span>
            )}
          </button>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-full text-gray-500 hover:text-blush-500 hover:bg-blush-50"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="px-4 py-3 flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "px-3 py-2.5 rounded-lg text-sm font-medium",
                    isActive ? "text-blush-500 bg-blush-50" : "text-gray-700 hover:bg-gray-50"
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
            <div className="my-1 border-t border-gray-100" />
            {isAuthenticated ? (
              <>
                <Link to="/account" onClick={() => setMenuOpen(false)} className="px-3 py-2.5 text-sm text-gray-700 rounded-lg hover:bg-gray-50">
                  My Account
                </Link>
                <Link to="/wishlist" onClick={() => setMenuOpen(false)} className="px-3 py-2.5 text-sm text-gray-700 rounded-lg hover:bg-gray-50">
                  Wishlist
                </Link>
                <button
                  onClick={() => { logout(); setMenuOpen(false); }}
                  className="text-left px-3 py-2.5 text-sm text-gray-500 rounded-lg hover:bg-gray-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2.5 text-sm text-blush-500 font-semibold rounded-lg"
              >
                Login / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
