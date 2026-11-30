import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import BlurCircle from "../components/BlurCircle";
import Loading from "../components/Loading";
import toast from "react-hot-toast";
import { TicketPercentIcon, CopyIcon, CheckIcon, ClockIcon } from "lucide-react";

const Vouchers = () => {
  const { axios, getToken, user } = useAppContext();
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);

  const fetchVouchers = async () => {
    try {
      setLoading(true);
      const token = user ? await getToken() : "";
      const { data } = await axios.get("/api/voucher/available", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (data.success) {
        setVouchers(data.vouchers || []);
      }
    } catch (error) {
      console.error("Lỗi khi tải kho voucher:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchVouchers();
  }, [user]);

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Đã sao chép mã ${code}`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const personalVouchers = vouchers.filter((v) => v.targetUser);
  const publicVouchers = vouchers.filter((v) => !v.targetUser);

  if (loading) return <Loading />;

  const renderVoucherCard = (v, isPersonal = false) => (
    <div
      key={v._id}
      className={`flex flex-col justify-between p-5 rounded-2xl border transition-colors ${
        isPersonal
          ? "bg-primary/5 border-primary/30"
          : "bg-white/5 border-white/10 hover:border-white/20"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-3 py-1 rounded-lg bg-primary/15 text-primary border border-primary/30 font-mono font-bold text-sm tracking-wider">
            {v.code}
          </span>
          {isPersonal && (
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Hoàn tiền cá nhân
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-white mb-1">{v.title}</h3>
        {v.description && (
          <p className="text-xs text-gray-400 leading-relaxed mb-3">{v.description}</p>
        )}

        <div className="space-y-1 text-xs text-gray-300 mb-4">
          <div>
            Giảm:{" "}
            <strong className="text-primary">
              {v.discountType === "percentage"
                ? `${v.discountValue}%${v.maxDiscount ? ` (tối đa ${v.maxDiscount.toLocaleString("vi-VN")} VNĐ)` : ""}`
                : `${Number(v.discountValue).toLocaleString("vi-VN")} VNĐ`}
            </strong>
          </div>
          {v.minOrderAmount > 0 && (
            <div className="text-gray-400">
              Đơn tối thiểu: {Number(v.minOrderAmount).toLocaleString("vi-VN")} VNĐ
            </div>
          )}
          <div className="flex items-center gap-1.5 text-gray-400 pt-1">
            <ClockIcon className="w-3.5 h-3.5" />
            <span>HSD: {new Date(v.endDate).toLocaleDateString("vi-VN")}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-white/10">
        <button
          onClick={() => handleCopy(v.code)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          {copiedCode === v.code ? (
            <>
              <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>Đã chép</span>
            </>
          ) : (
            <>
              <CopyIcon className="w-3.5 h-3.5" />
              <span>Sao chép mã</span>
            </>
          )}
        </button>
        <Link
          to="/movies"
          className="py-2 px-4 rounded-full bg-primary hover:bg-primary-dull text-xs font-semibold text-white transition-colors"
        >
          Dùng ngay
        </Link>
      </div>
    </div>
  );

  return (
    <div className="relative px-4 sm:px-8 md:px-16 lg:px-24 pt-28 md:pt-36 pb-20 min-h-screen text-white">
      <BlurCircle top="100px" left="50px" />
      <BlurCircle bottom="100px" right="50px" />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
            Kho Voucher & Ưu đãi
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Lưu mã giảm giá và voucher hoàn tiền cá nhân để áp dụng khi đặt vé xem phim.
          </p>
        </div>

        {vouchers.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
            <TicketPercentIcon className="w-10 h-10 text-gray-500 mx-auto mb-3" />
            <p className="text-gray-300 font-medium">Hiện chưa có voucher nào khả dụng</p>
            <p className="text-xs text-gray-500 mt-1">
              Các chương trình khuyến mãi mới sẽ sớm được cập nhật tại đây.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {personalVouchers.length > 0 && (
              <div>
                <h2 className="text-base font-bold text-white mb-4">
                  Voucher hoàn tiền của bạn ({personalVouchers.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {personalVouchers.map((v) => renderVoucherCard(v, true))}
                </div>
              </div>
            )}

            {publicVouchers.length > 0 && (
              <div>
                <h2 className="text-base font-bold text-white mb-4">
                  Ưu đãi đang áp dụng ({publicVouchers.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {publicVouchers.map((v) => renderVoucherCard(v, false))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Vouchers;
