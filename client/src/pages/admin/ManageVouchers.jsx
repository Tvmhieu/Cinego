import { useState, useEffect } from "react";
import { useAppContext } from "../../context/AppContext";
import Title from "../../components/admin/Title";
import toast from "react-hot-toast";
import {
  TicketPercentIcon,
  PlusIcon,
  Edit2Icon,
  Trash2Icon,
  SearchIcon,
  ClockIcon,
  UsersIcon,
  SparklesIcon,
} from "lucide-react";

const ManageVouchers = () => {
  const { axios, getToken } = useAppContext();
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // all, active, expired

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState(null);
  const [formData, setFormData] = useState({
    code: "",
    title: "",
    description: "",
    discountType: "percentage",
    discountValue: "",
    maxDiscount: "",
    minOrderAmount: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    usageLimit: 100,
    isActive: true,
  });

  const fetchVouchers = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const { data } = await axios.get("/api/voucher/admin/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) {
        setVouchers(data.vouchers);
      } else {
        toast.error(data.message || "Lỗi khi tải danh sách voucher");
      }
    } catch (error) {
      console.error(error);
      toast.error("Không thể kết nối đến máy chủ voucher");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  const handleOpenAdd = () => {
    setEditingVoucher(null);
    setFormData({
      code: "",
      title: "",
      description: "",
      discountType: "percentage",
      discountValue: "",
      maxDiscount: "",
      minOrderAmount: "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      usageLimit: 100,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (voucher) => {
    setEditingVoucher(voucher);
    setFormData({
      code: voucher.code,
      title: voucher.title,
      description: voucher.description || "",
      discountType: voucher.discountType || "percentage",
      discountValue: voucher.discountValue,
      maxDiscount: voucher.maxDiscount || "",
      minOrderAmount: voucher.minOrderAmount || "",
      startDate: new Date(voucher.startDate).toISOString().split("T")[0],
      endDate: new Date(voucher.endDate).toISOString().split("T")[0],
      usageLimit: voucher.usageLimit || 100,
      isActive: voucher.isActive !== false,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.title.trim() || !formData.discountValue || !formData.endDate) {
      return toast.error("Vui lòng điền đủ các trường thông tin bắt buộc!");
    }

    try {
      const token = await getToken();
      const payload = {
        ...formData,
        code: formData.code.trim().toUpperCase(),
        discountValue: Number(formData.discountValue),
        maxDiscount: Number(formData.maxDiscount) || 0,
        minOrderAmount: Number(formData.minOrderAmount) || 0,
        usageLimit: Number(formData.usageLimit) || 100,
      };

      if (editingVoucher) {
        const { data } = await axios.put(
          `/api/voucher/${editingVoucher._id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (data.success) {
          toast.success("Cập nhật mã giảm giá thành công!");
          setIsModalOpen(false);
          fetchVouchers();
        } else {
          toast.error(data.message);
        }
      } else {
        const { data } = await axios.post("/api/voucher/add", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (data.success) {
          toast.success("Tạo mã giảm giá thành công!");
          setIsModalOpen(false);
          fetchVouchers();
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi lưu mã giảm giá");
    }
  };

  const handleToggleActive = async (voucher) => {
    try {
      const token = await getToken();
      const { data } = await axios.put(
        `/api/voucher/${voucher._id}`,
        { isActive: !voucher.isActive },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(`Đã ${!voucher.isActive ? "kích hoạt" : "vô hiệu hóa"} ${voucher.code}`);
        setVouchers((prev) =>
          prev.map((v) => (v._id === voucher._id ? { ...v, isActive: !voucher.isActive } : v))
        );
      }
    } catch (error) {
      toast.error("Lỗi cập nhật voucher");
    }
  };

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Bạn có chắc muốn xóa/ngưng áp dụng mã "${code}"?`)) return;
    try {
      const token = await getToken();
      const { data } = await axios.delete(`/api/voucher/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) {
        toast.success(data.message);
        fetchVouchers();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Lỗi khi xóa mã giảm giá");
    }
  };

  const now = new Date();
  const filteredVouchers = vouchers.filter((v) => {
    const isExpired = new Date(v.endDate) < now;
    const matchSearch =
      v.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.title.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchSearch) return false;
    if (filterStatus === "active") return v.isActive && !isExpired;
    if (filterStatus === "expired") return !v.isActive || isExpired;
    return true;
  });

  return (
    <div className="flex-1 px-4 md:px-10 py-8 min-h-screen text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <Title text1="QUẢN LÝ" text2="MÃ KHUYẾN MÃI (VOUCHER)" />
          <p className="text-gray-400 text-sm mt-1">
            Tạo và cấu hình các mã giảm giá theo %, số tiền cố định, giới hạn lượt dùng và hạn sử dụng.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-5 py-3 bg-primary hover:bg-primary/90 text-white font-medium rounded-2xl shadow-[0_0_20px_rgba(248,69,101,0.3)] transition-all duration-300 active:scale-95 w-fit"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Tạo Mã Giảm Giá</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-2 w-full md:w-auto">
          {[
            { id: "all", label: "Tất cả" },
            { id: "active", label: "Đang hiệu lực" },
            { id: "expired", label: "Hết hạn / Đã tắt" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs md:text-sm font-medium transition ${
                filterStatus === tab.id
                  ? "bg-primary text-white shadow-[0_0_15px_rgba(248,69,101,0.4)]"
                  : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm theo mã hoặc tên voucher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-black/40 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary transition"
          />
        </div>
      </div>

      {/* List / Cards */}
      {loading ? (
        <div className="py-20 text-center text-gray-400">Đang tải danh sách voucher...</div>
      ) : filteredVouchers.length === 0 ? (
        <div className="py-20 text-center bg-white/5 rounded-2xl border border-white/10">
          <TicketPercentIcon className="w-12 h-12 mx-auto text-gray-500 mb-3 opacity-60" />
          <p className="text-gray-400 font-medium">Chưa có mã giảm giá nào phù hợp</p>
          <button
            onClick={handleOpenAdd}
            className="mt-4 px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-xl text-sm font-medium transition"
          >
            + Tạo voucher mới
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVouchers.map((voucher) => {
            const isExpired = new Date(voucher.endDate) < now;
            const isTargeted = !!voucher.targetUser;

            return (
              <div
                key={voucher._id}
                className={`relative group flex flex-col justify-between bg-white/5 border rounded-2xl p-5 backdrop-blur-md transition-all duration-300 hover:border-primary/50 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] ${
                  !voucher.isActive || isExpired ? "border-white/5 opacity-60" : "border-white/10"
                }`}
              >
                <div>
                  {/* Top Bar with Code & Status */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-xl bg-primary/20 text-primary border border-primary/30 font-mono font-bold text-sm tracking-wider flex items-center gap-1.5 shadow-[0_0_10px_rgba(248,69,101,0.2)]">
                        <SparklesIcon className="w-3.5 h-3.5" />
                        {voucher.code}
                      </span>
                      {isTargeted && (
                        <span className="px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px]">
                          Hoàn tiền cá nhân
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleToggleActive(voucher)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                        voucher.isActive && !isExpired
                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                          : "bg-red-500/20 text-red-400 border-red-500/30"
                      }`}
                    >
                      {isExpired ? "Đã hết hạn" : voucher.isActive ? "Đang bật" : "Đã tắt"}
                    </button>
                  </div>

                  <h3 className="font-bold text-base text-white group-hover:text-primary transition-colors">
                    {voucher.title}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2 min-h-[32px]">
                    {voucher.description || "Không có mô tả thêm."}
                  </p>

                  {/* Discount Details Badge */}
                  <div className="mt-4 p-3 rounded-xl bg-black/40 border border-white/5 space-y-1.5 text-xs text-gray-300">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Mức giảm:</span>
                      <span className="font-bold text-primary text-sm">
                        {voucher.discountType === "percentage"
                          ? `Giảm ${voucher.discountValue}%`
                          : `Giảm ${voucher.discountValue.toLocaleString("vi-VN")} đ`}
                      </span>
                    </div>

                    {voucher.discountType === "percentage" && voucher.maxDiscount > 0 && (
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-gray-400">Giảm tối đa:</span>
                        <span>{voucher.maxDiscount.toLocaleString("vi-VN")} đ</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-gray-400">Đơn tối thiểu:</span>
                      <span>
                        {voucher.minOrderAmount > 0
                          ? `${voucher.minOrderAmount.toLocaleString("vi-VN")} đ`
                          : "Không giới hạn"}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-gray-400">Lượt đã dùng:</span>
                      <span className="font-medium text-emerald-400">
                        {voucher.usedCount} / {voucher.usageLimit} lượt
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer with Expiry & Actions */}
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <ClockIcon className="w-3.5 h-3.5" />
                    <span>Hạn: {new Date(voucher.endDate).toLocaleDateString("vi-VN")}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(voucher)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition"
                      title="Sửa voucher"
                    >
                      <Edit2Icon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(voucher._id, voucher.code)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition"
                      title="Xóa/Tắt voucher"
                    >
                      <Trash2Icon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Add / Edit Voucher */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#121216] border border-white/15 rounded-3xl w-full max-w-lg p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <TicketPercentIcon className="w-5 h-5 text-primary" />
              {editingVoucher ? "Chỉnh Sửa Mã Giảm Giá" : "Tạo Mã Giảm Giá Mới"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                    Mã Code * (Viết hoa, viết liền)
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!!editingVoucher}
                    placeholder="VD: CINEGO50K, CHAOBANMOI"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-mono uppercase focus:outline-none focus:border-primary transition disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                    Loại giảm giá *
                  </label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#18181f] border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition text-white"
                  >
                    <option value="percentage">Giảm theo phần trăm (%)</option>
                    <option value="fixed">Giảm số tiền cố định (VNĐ)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  Tên chiến dịch / Tiêu đề hiển thị *
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: Giảm 20% Đặt Vé Suất Chiếu Đầu Tuần"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                    Giá trị giảm * ({formData.discountType === "percentage" ? "%" : "VNĐ"})
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder={formData.discountType === "percentage" ? "10, 20..." : "30000, 50000..."}
                    value={formData.discountValue}
                    onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition"
                  />
                </div>

                {formData.discountType === "percentage" && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                      Giảm tối đa (VNĐ) (0 = không giới hạn)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="5000"
                      placeholder="VD: 50000"
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                    Đơn tối thiểu (VNĐ)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    placeholder="VD: 100000 (0 = không yêu cầu)"
                    value={formData.minOrderAmount}
                    onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                    Ngày bắt đầu
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                    Ngày kết thúc *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  Tổng lượt sử dụng tối đa
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="100"
                  value={formData.usageLimit}
                  onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  Mô tả chi tiết điều kiện áp dụng
                </label>
                <textarea
                  rows="2"
                  placeholder="Áp dụng cho tất cả các suất chiếu trong tuần, không áp dụng cùng chương trình khác..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition resize-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="voucherActiveToggle"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                />
                <label htmlFor="voucherActiveToggle" className="text-sm font-medium cursor-pointer">
                  Kích hoạt cho phép khách hàng áp dụng ngay
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-6 border-t border-white/10 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-medium transition"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-medium shadow-[0_0_15px_rgba(248,69,101,0.4)] transition"
                >
                  {editingVoucher ? "Lưu Thay Đổi" : "Tạo Mã"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageVouchers;
