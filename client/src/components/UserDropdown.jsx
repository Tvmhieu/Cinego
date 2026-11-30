import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Ticket, TicketPercent, Shield, LogOut, ChevronDown } from "lucide-react";
import { useAppContext } from "../context/AppContext";

const UserDropdown = () => {
  const { user, logout, isAdmin } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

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

  const avatarSrc =
    user.image ||
    user.imageUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user.name || "User"
    )}&background=F84464&color=fff`;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer focus:outline-none"
      >
        <img
          src={avatarSrc}
          alt={user.name}
          className="w-9 h-9 rounded-full object-cover ring-1 ring-white/20 hover:ring-primary transition-all"
        />
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 hidden sm:block ${
            isOpen ? "rotate-180 text-white" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-64 bg-[#111114] border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden z-50 text-white">
          {/* User Header */}
          <div className="flex items-center gap-3 px-4 py-3.5 bg-white/[0.03] border-b border-white/10">
            <img
              src={avatarSrc}
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover ring-1 ring-white/15 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="font-semibold text-sm text-white truncate">
                  {user.name}
                </p>
                {isAdmin && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/30 shrink-0">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 truncate mt-0.5">{user.email}</p>
            </div>
          </div>

          {/* Menu Items */}
          <div className="p-1.5 space-y-0.5">
            <Link
              to="/my-bookings"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-3 px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-xl transition-colors"
            >
              <Ticket className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
              <span>Vé của tôi</span>
            </Link>

            <Link
              to="/vouchers"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-3 px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-xl transition-colors"
            >
              <TicketPercent className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
              <span>Kho Voucher</span>
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className="group flex items-center gap-3 px-3 py-2.5 text-sm text-primary hover:bg-primary/10 rounded-xl transition-colors font-medium"
              >
                <Shield className="w-4 h-4 text-primary" />
                <span>Trang Quản Trị</span>
              </Link>
            )}
          </div>

          {/* Logout */}
          <div className="p-1.5 border-t border-white/10">
            <button
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              className="w-full group flex items-center gap-3 px-3 py-2.5 text-sm text-gray-300 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-gray-400 group-hover:text-red-400 transition-colors" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDropdown;
