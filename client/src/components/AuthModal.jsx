import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { X, Mail, Lock, User, Eye, EyeOff, Film, KeyRound, ArrowLeft } from "lucide-react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const AuthModal = () => {
  const { axios, isAuthModalOpen, closeAuthModal, login, register, googleLogin } =
    useAppContext();
  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot" | "reset"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "register") {
        if (!name.trim()) {
          toast.error("Vui lòng nhập họ tên");
          return;
        }
        await register(name, email, password);
      } else if (mode === "login") {
        await login(email, password);
      } else if (mode === "forgot") {
        const { data } = await axios.post("/api/auth/forgot-password", { email });
        if (data.success) {
          toast.success(data.message);
          setMode("reset");
        } else {
          toast.error(data.message);
        }
      } else if (mode === "reset") {
        const { data } = await axios.post("/api/auth/reset-password", {
          email,
          otp,
          newPassword,
        });
        if (data.success) {
          toast.success(data.message);
          setOtp("");
          setNewPassword("");
          setMode("login");
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setLoading(false);
    }
  };

  const titles = {
    login: { h: "Chào mừng trở lại", p: "Đăng nhập để tiếp tục đặt vé và xem lịch sử" },
    register: { h: "Tạo tài khoản mới", p: "Điền thông tin bên dưới để bắt đầu đặt vé" },
    forgot: { h: "Quên mật khẩu", p: "Nhập email để nhận mã xác nhận 6 số" },
    reset: { h: "Đặt lại mật khẩu", p: `Nhập mã 6 số đã gửi tới ${email}` },
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={closeAuthModal}
    >
      <div
        className="relative w-full max-w-3xl bg-[#111114] border border-white/10 rounded-3xl shadow-2xl text-white overflow-hidden grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={closeAuthModal}
          aria-label="Đóng"
          className="absolute top-4 right-4 z-20 text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Editorial Cinema Panel (Desktop) */}
        <div className="hidden md:flex md:col-span-5 flex-col justify-between p-8 bg-[#0b0b0e] border-r border-white/10 relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-25 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=900&auto=format&fit=crop')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0e] via-[#0b0b0e]/70 to-[#0b0b0e]/40" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 text-2xl font-black italic tracking-tighter">
              <span className="text-primary">Cine</span>Go
            </div>
          </div>

          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-primary">
              <Film className="w-4 h-4" />
              <span>Trải nghiệm điện ảnh</span>
            </div>
            <h3 className="text-2xl font-bold leading-snug text-white">
              Đặt vé nhanh chóng, chọn ghế yêu thích.
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Lưu vé điện tử, tích hợp bắp nước và nhận ưu đãi thành viên chỉ trong vài giây.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-center">
          {(mode === "forgot" || mode === "reset") && (
            <button
              type="button"
              onClick={() => setMode("login")}
              className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white mb-4 w-fit cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại đăng nhập</span>
            </button>
          )}

          <div className="mb-6">
            <div className="md:hidden text-2xl font-black italic tracking-tighter mb-2">
              <span className="text-primary">Cine</span>Go
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {titles[mode].h}
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              {titles[mode].p}
            </p>
          </div>

          {(mode === "login" || mode === "register") && (
            <>
              <div className="mb-5 flex justify-center">
                <GoogleLogin
                  onSuccess={(credentialResponse) => {
                    if (credentialResponse.credential) {
                      googleLogin(credentialResponse.credential);
                    }
                  }}
                  onError={() => {
                    toast.error("Đăng nhập Google thất bại, vui lòng thử lại");
                  }}
                  theme="filled_black"
                  shape="pill"
                  size="large"
                  width="320"
                  text={mode === "register" ? "signup_with" : "signin_with"}
                />
              </div>

              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-[11px] uppercase tracking-wider text-gray-500 font-medium">
                  Hoặc với Email
                </span>
                <div className="flex-1 h-px bg-white/10" />
              </div>
            </>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Họ và tên
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Văn A"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary focus:bg-white/[0.06] transition-colors placeholder:text-gray-600"
                  />
                </div>
              </div>
            )}

            {mode !== "reset" && (
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    required
                    placeholder="tenban@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary focus:bg-white/[0.06] transition-colors placeholder:text-gray-600"
                  />
                </div>
              </div>
            )}

            {(mode === "login" || mode === "register") && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-gray-300">
                    Mật khẩu
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => setMode("forgot")}
                      className="text-xs text-primary hover:underline cursor-pointer"
                    >
                      Quên mật khẩu?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-primary focus:bg-white/[0.06] transition-colors placeholder:text-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {mode === "reset" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">
                    Mã xác nhận 6 số
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="123456"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white tracking-widest font-mono focus:outline-none focus:border-primary focus:bg-white/[0.06] transition-colors placeholder:text-gray-600"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">
                    Mật khẩu mới
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      placeholder="Tối thiểu 6 ký tự"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-primary focus:bg-white/[0.06] transition-colors placeholder:text-gray-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dull text-white font-semibold py-2.5 rounded-full transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer mt-2"
            >
              {loading
                ? "Đang xử lý..."
                : mode === "register"
                ? "Đăng ký tài khoản"
                : mode === "forgot"
                ? "Gửi mã xác nhận"
                : mode === "reset"
                ? "Xác nhận đổi mật khẩu"
                : "Đăng nhập"}
            </button>
          </form>

          {(mode === "login" || mode === "register") && (
            <p className="text-center text-xs text-gray-400 mt-5">
              {mode === "register" ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
              <button
                type="button"
                onClick={() => setMode(mode === "register" ? "login" : "register")}
                className="text-primary hover:underline font-semibold cursor-pointer"
              >
                {mode === "register" ? "Đăng nhập ngay" : "Đăng ký miễn phí"}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
