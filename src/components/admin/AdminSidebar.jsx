import { NavLink } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingBag, Boxes, Tag, X } from "lucide-react";

const LINKS = [
  { to: "/admin", end: true, icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/products", icon: Package, label: "Products" },
  { to: "/admin/orders", icon: ShoppingBag, label: "Orders" },
  { to: "/admin/inventory", icon: Boxes, label: "Inventory" },
];

export default function AdminSidebar({ mobileOpen, onClose }) {
  const nav = (
    <nav className="flex flex-col h-full">
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
        <span className="font-display text-xl text-white">সাজকথা</span>
        {onClose && (
          <button onClick={onClose} className="text-white/60 hover:text-white lg:hidden">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto py-4 px-3">
        <p className="text-xs font-semibold text-white/40 uppercase tracking-wider px-3 mb-2">Menu</p>
        {LINKS.map((l) => {
          const Icon = l.icon;
          return (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mb-1 transition ${
                  isActive
                    ? "bg-white/15 text-white"
                    : "text-white/60 hover:text-white hover:bg-white/8"
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {l.label}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-gray-900 flex-shrink-0 min-h-screen">
        {nav}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={onClose} />
          <aside className="relative w-56 bg-gray-900 flex flex-col z-50">
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
