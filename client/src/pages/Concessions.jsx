import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import BlurCircle from "../components/BlurCircle";
import Loading from "../components/Loading";
import {
  UtensilsCrossedIcon,
  SparklesIcon,
  FilmIcon,
  ArrowRightIcon,
  SearchIcon,
} from "lucide-react";

const Concessions = () => {
  const { axios } = useAppContext();
  const [concessions, setConcessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const categories = [
    { id: "all", label: "Tất cả menu" },
    { id: "combo", label: "Combo Tiết Kiệm" },
    { id: "popcorn", label: "Bắp Rang Bơ" },
    { id: "drink", label: "Nước Giải Khát" },
    { id: "snack", label: "Snack & Khác" },
  ];

  const fetchConcessions = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/concession/all");
      if (data.success) {
        setConcessions(data.concessions || []);
      }
    } catch (error) {
      console.error("Lỗi khi tải bắp nước:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchConcessions();
  }, []);

  const filteredItems = concessions.filter((item) => {
    const matchCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchCategory && matchSearch;
  });

  return (
    <div className="relative px-4 sm:px-8 md:px-16 lg:px-24 pt-28 md:pt-36 pb-20 min-h-screen text-white">
      <BlurCircle top="100px" left="50px" />
      <BlurCircle bottom="100px" right="50px" />

      {/* Hero Header */}
      <div className="relative z-10 text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-widest mb-4 shadow-[0_0_15px_rgba(248,69,101,0.2)]">
          <SparklesIcon className="w-4 h-4" />
          Ẩm Thực Rạp Chiếu Phim
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight">
          BẮP RANG GIÒN RỤM & <span className="text-primary">NƯỚC NGỌT MÁT LẠNH</span>
        </h1>
        <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
          Tăng trọn vẹn cảm xúc điện ảnh với menu bắp nổ thơm lừng chuẩn vị và các combo ưu đãi siêu tiết kiệm dành riêng cho bạn.
        </p>
      </div>

      {/* Category Tabs & Search */}
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4 mb-10 max-w-6xl mx-auto bg-white/5 p-4 rounded-3xl border border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                selectedCategory === cat.id
                  ? "bg-primary text-white shadow-[0_0_20px_rgba(248,69,101,0.4)] scale-105"
                  : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm món, combo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-2xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary transition"
          />
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <Loading />
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 max-w-xl mx-auto">
          <UtensilsCrossedIcon className="w-12 h-12 mx-auto text-gray-500 mb-3 opacity-60" />
          <p className="text-gray-400 font-medium">Không tìm thấy món bắp nước phù hợp</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-6xl mx-auto relative z-10">
          {filteredItems.map((item) => (
            <div
              key={item._id}
              className="group flex flex-col justify-between bg-white/5 border border-white/10 rounded-3xl p-5 backdrop-blur-md transition-all duration-500 hover:border-primary/50 hover:shadow-[0_20px_40px_rgba(0,0,0,0.5)] hover:-translate-y-1 overflow-hidden"
            >
              <div>
                {/* Image */}
                <div className="relative w-full h-48 rounded-2xl overflow-hidden bg-black/40 border border-white/10 mb-4 flex items-center justify-center">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-gray-500">
                      <UtensilsCrossedIcon className="w-10 h-10 mb-2 opacity-50 text-primary" />
                      <span className="text-xs">CineGo F&B</span>
                    </div>
                  )}

                  <span className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-black/70 backdrop-blur-md text-[11px] font-semibold border border-white/10 uppercase tracking-wider text-primary">
                    {item.category === "combo" ? "Hot Combo" : item.category}
                  </span>
                </div>

                {/* Content */}
                <h3 className="font-bold text-lg text-white group-hover:text-primary transition-colors line-clamp-1">
                  {item.name}
                </h3>
                <p className="text-xs text-gray-400 mt-1.5 line-clamp-2 min-h-[32px] leading-relaxed">
                  {item.description || "Hương vị thơm ngon, thích hợp khi xem cùng bạn bè và người thân."}
                </p>
              </div>

              {/* Price & Booking Call-to-action */}
              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-gray-400 block font-medium">Giá chỉ từ</span>
                  <span className="text-xl font-black text-primary">
                    {item.price.toLocaleString("vi-VN")} đ
                  </span>
                </div>

                <Link
                  to="/movies"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary/20 hover:bg-primary text-primary hover:text-white border border-primary/30 text-xs font-semibold transition-all duration-300 shadow-[0_0_15px_rgba(248,69,101,0.2)] active:scale-95"
                >
                  <span>Đặt kèm vé</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Promotion Banner Box */}
      <div className="relative z-10 max-w-6xl mx-auto mt-16 p-8 md:p-12 rounded-3xl bg-gradient-to-r from-primary/20 via-primary/10 to-transparent border border-primary/30 backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_10px_30px_rgba(248,69,101,0.15)]">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-primary mb-1 block">
            Mẹo tiết kiệm
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white">
            Đặt vé kèm Bắp Nước để nhận thêm ưu đãi!
          </h2>
          <p className="text-gray-300 text-sm mt-2 max-w-xl">
            Khi chọn suất chiếu và ghế ngồi, bạn có thể dễ dàng chọn combo bắp nước và áp dụng mã giảm giá để được khấu trừ trực tiếp.
          </p>
        </div>

        <Link
          to="/movies"
          className="flex items-center gap-2 px-8 py-4 bg-primary hover:bg-white hover:text-black text-white font-bold rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(248,69,101,0.4)] active:scale-95 whitespace-nowrap shrink-0"
        >
          <FilmIcon className="w-5 h-5" />
          <span>Xem Phim Đang Chiếu</span>
        </Link>
      </div>
    </div>
  );
};

export default Concessions;
