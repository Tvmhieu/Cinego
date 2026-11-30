import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Lock, Mail, Eye, EyeOff, ShieldAlert, LogOut, Home, AlertOctagon } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const AdminLogin = () => {
  const { user, isAdmin, login, googleLogin, logout, navigate } = useAppContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
    } finally {
      setLoading(false);
    }
  };

  // Case 1: User is logged in but DOES NOT have admin rights
  if (user && !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen px-4 bg-[#09090b] text-white">
        <div className="w-full max-w-md p-8 bg-[#111114] border border-red-500/30 rounded-2xl shadow-2xl text-center">
          <div className="inline-flex p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 mb-4">
            <AlertOctagon className="w-9 h-9" />
          </div>

          <h1 className="text-xl font-bold tracking-tight text-white mb-2">
            Từ Chối Truy Cập (403)
          </h1>
          <p className="text-sm text-gray-400 mb-2">
            Bạn đang đăng nhập với tài khoản:
          </p>
          <div className="bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm font-mono text-gray-200 truncate mb-4">
            {user.email}
          </div>
          <p className="text-xs text-gray-400 mb-6 leading-relaxed">
            Tài khoản này không có quyền Quản trị viên. Vui lòng đăng nhập bằng tài khoản Quản trị để tiếp tục.
          </p>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => logout()}
              className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dull text-white font-semibold py-2.5 rounded-full transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất & Đổi tài khoản</span>
            </button>

            <button
              onClick={() => navigate("/")}
              className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-gray-300 font-medium py-2.5 rounded-full transition-colors border border-white/10 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Quay về Trang chủ</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Case 2: User is NOT logged in at all -> Show Secure Admin Login Form
  return (
    <div className="flex items-center justify-center min-h-screen px-4 bg-[#09090b] text-white">
      <div className="w-full max-w-md p-8 bg-[#111114] border border-white/10 rounded-2xl shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary mb-3">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black italic tracking-tighter">
            <span className="text-primary">Cine</span>Go Admin
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Đăng nhập bằng tài khoản Quản trị viên
          </p>
        </div>

        {/* Google Login */}
        <div className="flex justify-center mb-5">
          <GoogleLogin
            onSuccess={(credentialResponse) => {
              if (credentialResponse.credential) {
                googleLogin(credentialResponse.credential);
              }
            }}
            onError={() => {
              toast.error("Đăng nhập Google thất bại");
            }}
            theme="filled_black"
            shape="pill"
            size="large"
            text="signin_with"
          />
        </div>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-xs uppercase tracking-wider text-gray-500 font-medium">
            Hoặc mật khẩu Admin
          </span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Email Quản trị
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                required
                placeholder="admin@cinego.vn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary transition-colors placeholder:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-primary transition-colors placeholder:text-gray-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dull text-white font-semibold py-2.5 rounded-full transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Đang xác thực..." : "Đăng nhập Quản trị"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
