import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Lock, Mail, Eye, EyeOff, ShieldAlert, Sparkles } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const AdminLogin = () => {
  const { login, googleLogin } = useAppContext();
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

  const handleQuickAdmin = () => {
    setEmail("admin@cinego.vn");
    setPassword("CineGoAdmin@2026!");
    toast.success("Đã điền tài khoản Admin test!");
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4 bg-zinc-950 text-white">
      <div className="w-full max-w-md p-8 bg-zinc-900/90 border border-white/10 rounded-3xl shadow-2xl backdrop-blur-xl relative overflow-hidden">
        {/* Glow background */}
        <div className="absolute -top-24 -left-24 w-56 h-56 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-56 h-56 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary mb-3">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black italic tracking-tighter">
            <span className="text-primary">Cine</span>Go Admin
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Cổng đăng nhập dành riêng cho Quản trị viên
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
          <span className="text-xs uppercase tracking-wider text-gray-400 font-medium">
            Hoặc mật khẩu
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
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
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
            className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-2.5 rounded-xl transition-all shadow-lg shadow-primary/30 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Đang xác thực..." : "Đăng nhập Quản trị"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-white/10 text-center">
          <button
            type="button"
            onClick={handleQuickAdmin}
            className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 transition-colors bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Điền nhanh Admin: admin@cinego.vn</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
