import { Menu, Bell, User } from "lucide-react";
import useAuthStore from "@/store/authStore";

export default function AdminHeader({ onMenuToggle }) {
  const { user } = useAuthStore();
  return (
    <header className="bg-white border-b border-gray-100 px-4 sm:px-6 py-3 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        <button onClick={onMenuToggle} className="lg:hidden text-gray-500 hover:text-gray-700 transition">
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-sm font-semibold text-gray-700 hidden sm:block">Admin Panel</h2>
      </div>
      <div className="flex items-center gap-3">
        <button className="relative text-gray-500 hover:text-gray-700 transition">
          <Bell className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <div className="w-8 h-8 rounded-full bg-blush-100 flex items-center justify-center">
            <User className="w-4 h-4 text-blush-500" />
          </div>
          <span className="hidden sm:block font-medium">{user?.first_name || "Admin"}</span>
        </div>
      </div>
    </header>
  );
}
