import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Ticket, Heart, Shield, LogOut, ChevronDown, User as UserIcon } from "lucide-react";
import { useAppContext } from "../context/AppContext";

const UserDropdown = () => {
  const { user, logout, isAdmin } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1 rounded-full hover:bg-white/10 transition-all cursor-pointer focus:outline-none"
      >
        <img
          src={
            user.image ||
            user.imageUrl ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              user.name || "User"
            )}&background=F84464&color=fff`
          }
          alt={user.name}
          className="w-9 h-9 rounded-full object-cover ring-2 ring-white/20 hover:ring-primary transition-all shadow-md"
        />
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform hidden sm:block ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-64 bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl p-2 z-50 text-white animate-fadeIn backdrop-blur-xl">
          {/* User brief */}
          <div className="px-3 py-2.5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <p className="font-semibold text-sm truncate">{user.name}</p>
              {isAdmin && (
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-primary/20 text-primary border border-primary/30">
                  Admin
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 truncate mt-0.5">{user.email}</p>
          </div>

          {/* Menu items */}
          <div className="py-1">
            <Link
              to="/my-bookings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
            >
              <Ticket className="w-4 h-4 text-primary" />
              <span>Vé của tôi</span>
            </Link>

            <Link
              to="/favourite"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
            >
              <Heart className="w-4 h-4 text-rose-500" />
              <span>Phim yêu thích</span>
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-amber-400 hover:bg-amber-500/10 rounded-xl transition-colors font-medium"
              >
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Trang Quản Trị</span>
              </Link>
            )}
          </div>

          <div className="pt-1 border-t border-white/10">
            <button
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDropdown;
