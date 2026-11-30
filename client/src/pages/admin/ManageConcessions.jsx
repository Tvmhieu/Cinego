import { useState, useEffect } from "react";
import { useAppContext } from "../../context/AppContext";
import Title from "../../components/admin/Title";
import toast from "react-hot-toast";
import {
  UtensilsCrossedIcon,
  PlusIcon,
  Edit2Icon,
  Trash2Icon,
  CheckCircle2Icon,
  XCircleIcon,
  SearchIcon,
  TagIcon,
  UploadIcon,
} from "lucide-react";

const ManageConcessions = () => {
  const { axios, getToken } = useAppContext();
  const [concessions, setConcessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "combo",
    image: "",
    stock: 999,
    isActive: true,
  });

  const categories = [
    { id: "all", label: "Tất cả" },
    { id: "combo", label: "Combo Ưu Đãi" },
    { id: "popcorn", label: "Bắp Rang" },
    { id: "drink", label: "Nước Uống" },
    { id: "snack", label: "Snack & Khác" },
  ];

  const fetchConcessions = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const { data } = await axios.get("/api/concession/admin/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) {
        setConcessions(data.concessions);
      } else {
        toast.error(data.message || "Không thể tải danh sách bắp nước");
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi tải dữ liệu bắp nước");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConcessions();
  }, []);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "combo",
      image: "",
      stock: 999,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description || "",
      price: item.price,
      category: item.category || "combo",
      image: item.image || "",
      stock: item.stock !== undefined ? item.stock : 999,
      isActive: item.isActive !== false,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price) {
      return toast.error("Vui lòng nhập tên và giá sản phẩm");
    }

    try {
      const token = await getToken();
      const payload = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
      };

      if (editingItem) {
        const { data } = await axios.put(
          `/api/concession/${editingItem._id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (data.success) {
          toast.success("Cập nhật thành công!");
          setIsModalOpen(false);
          fetchConcessions();
        } else {
          toast.error(data.message);
        }
      } else {
        const { data } = await axios.post("/api/concession/add", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (data.success) {
          toast.success("Thêm món mới thành công!");
          setIsModalOpen(false);
          fetchConcessions();
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Đã xảy ra lỗi khi lưu sản phẩm");
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      const token = await getToken();
      const { data } = await axios.put(
        `/api/concession/${item._id}`,
        { isActive: !item.isActive },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(`Đã ${!item.isActive ? "mở bán" : "ngưng bán"} ${item.name}`);
        setConcessions((prev) =>
          prev.map((c) => (c._id === item._id ? { ...c, isActive: !item.isActive } : c))
        );
      }
    } catch (error) {
      toast.error("Lỗi khi đổi trạng thái món");
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc muốn xóa/ngưng kinh doanh "${name}"?`)) return;
    try {
      const token = await getToken();
      const { data } = await axios.delete(`/api/concession/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) {
        toast.success(data.message);
        fetchConcessions();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Lỗi khi xóa sản phẩm");
    }
  };

  const filteredConcessions = concessions.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchCat = selectedCategory === "all" || item.category === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="flex-1 px-4 md:px-10 py-8 min-h-screen text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <Title text1="QUẢN LÝ" text2="BẮP & NƯỚC (F&B)" />
          <p className="text-gray-400 text-sm mt-1">
            Quản lý menu combo bắp nước bán kèm vé xem phim, gia tăng doanh thu cụm rạp.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dull text-white font-medium rounded-full transition-colors active:scale-95 w-fit cursor-pointer"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Thêm Món Mới</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md">
        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs md:text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? "bg-primary text-white"
                  : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm tên bắp, nước, combo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-black/40 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary transition"
          />
        </div>
      </div>

      {/* Product List Grid */}
      {loading ? (
        <div className="py-20 text-center text-gray-400">Đang tải danh sách bắp nước...</div>
      ) : filteredConcessions.length === 0 ? (
        <div className="py-20 text-center bg-white/5 rounded-2xl border border-white/10">
          <UtensilsCrossedIcon className="w-12 h-12 mx-auto text-gray-500 mb-3 opacity-60" />
          <p className="text-gray-400 font-medium">Chưa có sản phẩm nào trong danh mục này</p>
          <button
            onClick={handleOpenAdd}
            className="mt-4 px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-xl text-sm font-medium transition"
          >
            + Tạo món đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredConcessions.map((item) => (
            <div
              key={item._id}
              className={`group flex flex-col justify-between bg-white/5 border rounded-2xl p-5 backdrop-blur-md transition-all duration-300 hover:border-primary/50 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] ${
                item.isActive ? "border-white/10" : "border-red-500/30 opacity-75"
              }`}
            >
              <div>
                {/* Product Image / Placeholder */}
                <div className="relative w-full h-44 rounded-xl overflow-hidden bg-black/40 border border-white/10 mb-4 flex items-center justify-center">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-gray-500">
                      <UtensilsCrossedIcon className="w-10 h-10 mb-2 opacity-50 text-primary" />
                      <span className="text-xs">Chưa có ảnh</span>
                    </div>
                  )}

                  {/* Category Pill */}
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-[11px] font-medium border border-white/10 uppercase tracking-wider text-gray-300">
                    {item.category}
                  </span>

                  {/* Status Pill */}
                  <button
                    onClick={() => handleToggleStatus(item)}
                    title="Click để đổi trạng thái"
                    className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg backdrop-blur-md text-[11px] font-medium flex items-center gap-1 border transition ${
                      item.isActive
                        ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                        : "bg-red-500/20 text-red-400 border-red-500/30"
                    }`}
                  >
                    {item.isActive ? "Đang bán" : "Ngưng bán"}
                  </button>
                </div>

                {/* Details */}
                <h3 className="font-bold text-base text-white group-hover:text-primary transition-colors line-clamp-1">
                  {item.name}
                </h3>
                <p className="text-xs text-gray-400 mt-1 line-clamp-2 min-h-[32px]">
                  {item.description || "Không có mô tả chi tiết."}
                </p>
              </div>

              {/* Price & Actions */}
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 block">Đơn giá</span>
                  <span className="text-lg font-bold text-primary">
                    {(item.price || 0).toLocaleString("vi-VN")} đ
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition"
                    title="Sửa sản phẩm"
                  >
                    <Edit2Icon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id, item.name)}
                    className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition"
                    title="Xóa/Ngưng bán"
                  >
                    <Trash2Icon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#121216] border border-white/15 rounded-3xl w-full max-w-lg p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-primary" />
              {editingItem ? "Chỉnh Sửa Bắp & Nước" : "Thêm Món Mới"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  Tên sản phẩm *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Bắp Ngọt + 2 Nước Coca lớn"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                    Phân loại
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#18181f] border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition text-white"
                  >
                    <option value="combo">Combo Ưu Đãi</option>
                    <option value="popcorn">Bắp Rang</option>
                    <option value="drink">Nước Uống</option>
                    <option value="snack">Snack & Khác</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                    Giá bán (VNĐ) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1000"
                    placeholder="85000"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  Mô tả món
                </label>
                <textarea
                  rows="2"
                  placeholder="1 bắp rang bơ phô mai lớn + 2 ly Coca Cola 32oz mát lạnh..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  Hình ảnh (URL hoặc Chọn từ máy)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="https://... hoặc chọn ảnh từ máy"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary transition"
                  />
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl text-xs font-medium text-white cursor-pointer transition whitespace-nowrap">
                    <UploadIcon className="w-4 h-4" />
                    <span>Chọn ảnh</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          const img = new Image();
                          img.onload = () => {
                            const maxDim = 600;
                            let { width, height } = img;
                            if (width > maxDim || height > maxDim) {
                              if (width > height) {
                                height = Math.round((height * maxDim) / width);
                                width = maxDim;
                              } else {
                                width = Math.round((width * maxDim) / height);
                                height = maxDim;
                              }
                            }
                            const canvas = document.createElement("canvas");
                            canvas.width = width;
                            canvas.height = height;
                            const ctx = canvas.getContext("2d");
                            ctx.drawImage(img, 0, 0, width, height);
                            const base64 = canvas.toDataURL("image/jpeg", 0.8);
                            setFormData((prev) => ({ ...prev, image: base64 }));
                            toast.success("Đã tải ảnh lên form!");
                          };
                          img.src = ev.target.result;
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>
                {formData.image && (
                  <div className="mt-2.5 flex items-center gap-3">
                    <img
                      src={formData.image}
                      alt="Preview"
                      className="w-14 h-14 rounded-lg object-cover border border-white/10"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, image: "" })}
                      className="text-xs text-red-400 hover:underline cursor-pointer"
                    >
                      Xóa ảnh
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                />
                <label htmlFor="isActiveToggle" className="text-sm font-medium cursor-pointer">
                  Mở bán ngay lập tức trên hệ thống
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
                  className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dull text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  {editingItem ? "Lưu Thay Đổi" : "Tạo Mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageConcessions;
