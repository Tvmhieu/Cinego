import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import BlurCircle from "../components/BlurCircle";
import Loading from "../components/Loading";
import toast from "react-hot-toast";
import { TicketPercentIcon, CopyIcon, CheckIcon, ArrowUpRightIcon } from "lucide-react";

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

  const formatShortValue = (v) => {
    if (v.discountType === "percentage") return `${v.discountValue}%`;
    const val = Number(v.discountValue);
    if (val >= 1000) return `${Math.round(val / 1000)}K`;
    return `${val}đ`;
  };

  const renderTicketCard = (v, isPersonal = false) => (
    <div
      key={v._id}
      className={`group relative flex flex-col sm:flex-row rounded-2xl overflow-hidden border transition-colors ${
        isPersonal
          ? "bg-[#141114] border-primary/40"
          : "bg-[#111114] border-white/10 hover:border-white/20"
      }`}
    >
      {/* Left Ticket Stub (Discount Value) */}
      <div className="relative sm:w-36 shrink-0 bg-[#0b0b0e] p-5 flex sm:flex-col items-center justify-between sm:justify-center text-center border-b sm:border-b-0 sm:border-r border-dashed border-white/15">
        {/* Ticket notches */}
        <div className="hidden sm:block absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-[#09090b] border-b border-white/10" />
        <div className="hidden sm:block absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-[#09090b] border-t border-white/10" />

        <div>
          <span className="text-[11px] uppercase tracking-widest text-gray-500 font-semibold block">
            Giảm
          </span>
          <span className="text-3xl sm:text-4xl font-black tracking-tight text-primary leading-none mt-1 block">
            {formatShortValue(v)}
          </span>
        </div>

        {v.discountType === "percentage" && v.maxDiscount ? (
          <span className="text-[11px] text-gray-400 sm:mt-2">
            Tối đa {Number(v.maxDiscount).toLocaleString("vi-VN")}đ
          </span>
        ) : (
          <span className="text-[11px] text-gray-500 sm:mt-2">
            Trực tiếp
          </span>
        )}
      </div>

      {/* Right Ticket Body */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-bold text-white leading-snug">
              {v.title}
            </h3>
            {isPersonal && (
              <span className="shrink-0 text-[10px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30">
                Hoàn vé
              </span>
            )}
          </div>

          {v.description && (
            <p className="text-xs text-gray-400 mt-1.5 line-clamp-2 leading-relaxed">
              {v.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400 mt-3">
            <span>
              Đơn tối thiểu:{" "}
              <strong className="text-gray-200 font-medium">
                {v.minOrderAmount > 0
                  ? `${Number(v.minOrderAmount).toLocaleString("vi-VN")}đ`
                  : "0đ"}
              </strong>
            </span>
            <span className="text-white/20">•</span>
            <span>
              HSD:{" "}
              <strong className="text-gray-200 font-medium">
                {new Date(v.endDate).toLocaleDateString("vi-VN")}
              </strong>
            </span>
          </div>
        </div>

        {/* Bottom Action Row */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
          <button
            onClick={() => handleCopy(v.code)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono font-bold text-white tracking-wider transition-colors cursor-pointer"
          >
            <span>{v.code}</span>
            {copiedCode === v.code ? (
              <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <CopyIcon className="w-3.5 h-3.5 text-gray-400" />
            )}
          </button>

          <Link
            to="/movies"
            className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-primary hover:bg-primary-dull text-xs font-semibold text-white transition-colors"
          >
            <span>Đặt vé</span>
            <ArrowUpRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative px-4 sm:px-8 md:px-16 lg:px-24 pt-28 md:pt-36 pb-20 min-h-screen text-white">
      <BlurCircle top="100px" left="50px" />
      <BlurCircle bottom="100px" right="50px" />

      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
            Kho Voucher & Ưu đãi
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Sao chép mã giảm giá hoặc voucher hoàn tiền để áp dụng khi thanh toán vé.
          </p>
        </div>

        {vouchers.length === 0 ? (
          <div className="bg-[#111114] border border-white/10 rounded-2xl p-12 text-center">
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
                <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">
                  Voucher hoàn tiền của bạn ({personalVouchers.length})
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {personalVouchers.map((v) => renderTicketCard(v, true))}
                </div>
              </div>
            )}

            {publicVouchers.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">
                  Ưu đãi đang áp dụng ({publicVouchers.length})
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {publicVouchers.map((v) => renderTicketCard(v, false))}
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
