import { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { assets } from "../assets/assets";
import Loading from "../components/Loading";
import {
  ArrowRightIcon,
  ClockIcon,
  TicketPlus,
  UtensilsCrossedIcon,
  PlusIcon,
  MinusIcon,
  TicketPercentIcon,
  CheckIcon,
  XIcon,
  SparklesIcon,
} from "lucide-react";
import isoTimeFormat from "../lib/isoTimeFormat";
import BlurCircle from "../components/BlurCircle";
import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext";

const SeatLayout = ({ propId, propDate }) => {
  const { id: paramId, date: paramDate } = useParams();
  const id = propId || paramId;
  const date = propDate || paramDate;

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [selectedTime, setSelectedTime] = useState(null);
  const [show, setShow] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  // F&B Concessions State
  const [concessionsList, setConcessionsList] = useState([]);
  const [selectedConcessions, setSelectedConcessions] = useState({}); // { [id]: quantity }
  const [concessionsLoading, setConcessionsLoading] = useState(false);

  // Voucher State
  const [voucherCodeInput, setVoucherCodeInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [availableVouchers, setAvailableVouchers] = useState([]);
  const [verifyingVoucher, setVerifyingVoucher] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const { axios, getToken, user } = useAppContext();

  const getShow = async () => {
    try {
      const { data } = await axios.get(`/api/show/${id}`);
      if (data.success) {
        setShow(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchConcessions = async () => {
    try {
      setConcessionsLoading(true);
      const { data } = await axios.get("/api/concession/all");
      if (data.success) {
        setConcessionsList(data.concessions || []);
      }
    } catch (error) {
      console.error("Lỗi khi tải menu bắp nước:", error);
    } finally {
      setConcessionsLoading(false);
    }
  };

  const fetchAvailableVouchers = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get("/api/voucher/available", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (data.success) {
        setAvailableVouchers(data.vouchers || []);
      }
    } catch (error) {
      // Quiet fail if not logged in yet
    }
  };

  useEffect(() => {
    getShow();
    fetchConcessions();
    fetchAvailableVouchers();
  }, [id]);

  useEffect(() => {
    if (selectedTime) {
      getOccupiedSeats();
    }
  }, [selectedTime]);

  const getOccupiedSeats = async () => {
    try {
      const { data } = await axios.get(
        `/api/booking/seats/${selectedTime.showId}`
      );
      if (data.success) {
        setOccupiedSeats(data.occupiedSeats);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleSeatClick = (seatId) => {
    if (!selectedTime) {
      document.getElementById("timeSelect")?.scrollIntoView({ behavior: "smooth" });
      return toast("Vui lòng chọn khung giờ chiếu trước");
    }
    if (!selectedSeats.includes(seatId) && selectedSeats.length >= 8) {
      return toast("Bạn chỉ được chọn tối đa 8 ghế mỗi lần đặt");
    }
    if (occupiedSeats.includes(seatId)) {
      return toast("Ghế này đã có người đặt");
    }
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((seat) => seat !== seatId)
        : [...prev, seatId]
    );
  };

  // Concessions Quantity Handlers
  const handleUpdateConcession = (concessionId, delta) => {
    setSelectedConcessions((prev) => {
      const currentQty = prev[concessionId] || 0;
      const newQty = Math.max(0, currentQty + delta);
      if (newQty === 0) {
        const next = { ...prev };
        delete next[concessionId];
        return next;
      }
      return { ...prev, [concessionId]: newQty };
    });
  };

  // Calculate Seat Total
  const seatTotal = useMemo(() => {
    if (!selectedTime) return 0;
    let total = 0;
    const basePrice = selectedTime.price || 85000;

    if (selectedTime.room && selectedTime.room.layout) {
      selectedSeats.forEach((seatId) => {
        let found = false;
        for (const row of selectedTime.room.layout) {
          const seat = row.seats.find((s) => s.id === seatId);
          if (seat) {
            total += basePrice * (seat.priceMultiplier || 1);
            found = true;
            break;
          }
        }
        if (!found) total += basePrice;
      });
    } else {
      total = selectedSeats.length * basePrice;
    }
    return total;
  }, [selectedSeats, selectedTime]);

  // Calculate Concession Total
  const concessionTotal = useMemo(() => {
    let total = 0;
    Object.entries(selectedConcessions).forEach(([cId, qty]) => {
      const item = concessionsList.find((c) => c._id === cId);
      if (item && qty > 0) {
        total += item.price * qty;
      }
    });
    return total;
  }, [selectedConcessions, concessionsList]);

  const subtotal = seatTotal + concessionTotal;

  // Verify Voucher
  const handleApplyVoucher = async (codeToVerify) => {
    const code = (codeToVerify || voucherCodeInput).trim().toUpperCase();
    if (!code) return toast.error("Vui lòng nhập mã giảm giá");
    if (subtotal === 0) return toast.error("Vui lòng chọn ghế trước khi áp dụng mã giảm giá");

    try {
      setVerifyingVoucher(true);
      const token = await getToken();
      const { data } = await axios.post(
        "/api/voucher/verify",
        { code, orderAmount: subtotal },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      if (data.success) {
        setAppliedVoucher(data.voucher);
        setVoucherCodeInput(data.voucher.code);
        toast.success(data.message || "Áp dụng voucher thành công!");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi kiểm tra mã giảm giá");
    } finally {
      setVerifyingVoucher(false);
    }
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherCodeInput("");
    toast("Đã bỏ áp dụng mã giảm giá");
  };

  // Grand Total
  const discountAmount = appliedVoucher ? appliedVoucher.discountAmount : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount);

  // Book Tickets & Proceed to Payment
  const bookTickets = async () => {
    try {
      if (!user) return toast.error("Vui lòng đăng nhập để tiếp tục");

      if (!selectedSeats || !selectedSeats.length) {
        document.getElementById("timeSelect")?.scrollIntoView({ behavior: "smooth" });
        return toast.error("Vui lòng chọn khung giờ và ít nhất một ghế ngồi");
      }

      if (!customerName.trim() || !customerPhone.trim()) {
        document.getElementById("contactInfo")?.scrollIntoView({ behavior: "smooth" });
        return toast.error("Vui lòng nhập họ tên và số điện thoại liên hệ");
      }

      if (!/^\d{9,11}$/.test(customerPhone.trim())) {
        return toast.error("Số điện thoại không hợp lệ (9 - 11 chữ số)");
      }

      setIsSubmitting(true);

      const concessionsPayload = Object.entries(selectedConcessions)
        .filter(([_, qty]) => qty > 0)
        .map(([id, qty]) => ({ id, quantity: qty }));

      const { data } = await axios.post(
        "/api/booking/create",
        {
          showId: selectedTime.showId,
          selectedSeats,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          concessions: concessionsPayload,
          voucherCode: appliedVoucher?.code || undefined,
        },
        { headers: { Authorization: `Bearer ${await getToken()}` } }
      );

      if (data.success) {
        navigate(`/payment/${data.bookingId}`);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message || "Đã xảy ra lỗi khi tạo đơn đặt vé");
    } finally {
      setIsSubmitting(false);
    }
  };

  return show ? (
    <div className={`flex flex-col relative ${propId ? "mt-10" : "px-4 md:px-12 lg:px-24 py-24 md:pt-40"}`}>
      {/* Ambient background glow */}
      {!propId && <div className="absolute top-40 right-20 w-96 h-96 bg-primary/10 blur-[150px] rounded-full pointer-events-none" />}

      {/* STEP 1: Suất Chiếu */}
      <div className="flex flex-col items-center mb-10 md:mb-16 w-full relative z-10" id="timeSelect">
        <p className="text-lg md:text-xl font-bold mb-6 flex items-center gap-3 tracking-wide">
          <span className="bg-white/10 text-primary border border-primary/30 w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-[0_0_10px_rgba(248,69,101,0.2)]">1</span>
          Chọn suất chiếu
        </p>

        <div
          className={`flex flex-wrap justify-center gap-3 md:gap-4 p-5 md:p-6 rounded-3xl transition-all duration-500 bg-white/5 backdrop-blur-md border border-white/5 ${
            !selectedTime ? "ring-2 ring-primary ring-offset-4 ring-offset-[#09090b] shadow-[0_0_30px_rgba(248,69,101,0.3)]" : ""
          }`}
        >
          {(Array.isArray(show?.dateTime?.[date]) ? show.dateTime[date] : []).map((item) => (
            <div
              key={item.time}
              onClick={() => setSelectedTime(item)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-full cursor-pointer transition-all duration-300 border ${
                selectedTime?.time === item.time
                  ? "bg-primary text-white border-primary scale-105 shadow-[0_0_20px_rgba(248,69,101,0.6)]"
                  : "bg-white/5 hover:bg-white/10 text-gray-300 border-white/10 hover:border-white/30"
              }`}
            >
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2">
                  <ClockIcon className="w-4 h-4" />
                  <p className="text-sm font-medium tracking-wider">{isoTimeFormat(item.time)}</p>
                </div>
                {item.totalSeats !== undefined && (
                  <p className={`text-[10px] mt-1 font-medium ${selectedTime?.time === item.time ? "text-white/90" : "text-gray-400"}`}>
                    còn {Math.max(0, item.totalSeats - (item.occupiedSeatsCount || 0))}/{item.totalSeats} ghế
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* STEP 2: Sơ đồ ghế */}
      <div className="relative flex flex-col items-center flex-1 max-md:mt-8 z-10">
        <BlurCircle top="-100px" left="-100px" />

        <h1 className="mb-2 md:mb-6 text-xl md:text-2xl font-bold flex items-center gap-3 tracking-wide">
          <span className="bg-white/10 text-primary border border-primary/30 w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-[0_0_10px_rgba(248,69,101,0.2)]">2</span>
          Chọn ghế ngồi
        </h1>
        <p className="md:hidden text-[11px] text-gray-400 mb-4 flex items-center gap-1">
          👈 Vuốt ngang để xem và chọn toàn bộ hàng ghế 👉
        </p>

        <div
          className={`w-full max-w-full overflow-x-auto pb-6 no-scrollbar p-6 md:p-10 rounded-3xl transition-all duration-500 bg-white/5 backdrop-blur-md border border-white/5 shadow-2xl ${
            selectedTime && selectedSeats.length === 0 ? "ring-2 ring-primary ring-offset-4 ring-offset-[#09090b] shadow-[0_0_40px_rgba(248,69,101,0.2)] bg-primary/5" : ""
          }`}
        >
          <div className={`flex flex-col items-center text-xs text-gray-300 min-w-[600px] transition-all duration-500 ${!selectedTime ? "opacity-30 grayscale blur-[2px]" : ""}`}>
            {/* Cinematic Screen */}
            <div className="relative w-full max-w-[500px] mb-12 flex flex-col items-center">
              <div className="w-full h-2 bg-white/20 rounded-t-full shadow-[0_-15px_40px_rgba(255,255,255,0.2)] blur-[1px]" />
              <img src={assets.screenImage} alt="screen" className="w-full mt-2 drop-shadow-[0_20px_30px_rgba(255,255,255,0.15)]" />
              <p className="mt-4 text-sm font-medium tracking-[0.2em] text-gray-400 drop-shadow-md">MÀN HÌNH</p>
            </div>

            <div className="flex flex-col gap-2 md:gap-3 mb-6 md:mb-8">
              {selectedTime?.room?.layout ? (
                selectedTime.room.layout.map((row, rIndex) => (
                  <div key={rIndex} className="flex gap-2 md:gap-3 items-center mt-2 justify-center">
                    <div className="w-6 md:w-8 text-center font-bold text-lg">{row.rowName}</div>
                    <div className="flex items-center justify-center gap-2 md:gap-3">
                      {row.seats.map((seat) => {
                        const seatId = seat.id;
                        const isSelected = selectedSeats.includes(seatId);
                        const isOccupied = occupiedSeats.includes(seatId);
                        const isVip = seat.type === "vip";
                        const isEmpty = seat.type === "empty";

                        if (isEmpty) {
                          return <div key={seatId} className="h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 opacity-0 cursor-default pointer-events-none"></div>;
                        }

                        return (
                          <button
                            key={seatId}
                            onClick={() => handleSeatClick(seatId)}
                            disabled={isOccupied}
                            className={`h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 rounded-lg flex items-center justify-center text-[10px] md:text-xs font-medium transition-all duration-300 border ${
                              isSelected
                                ? "bg-primary text-white border-primary shadow-[0_0_15px_rgba(248,69,101,0.6)] scale-110"
                                : isOccupied
                                ? "bg-white/5 text-white/20 border-white/5 opacity-40 cursor-not-allowed"
                                : isVip
                                ? "bg-yellow-500/20 text-yellow-500 border-yellow-500/50 hover:bg-yellow-500 hover:text-black hover:shadow-[0_0_10px_rgba(234,179,8,0.5)]"
                                : "bg-white/5 text-white/70 border-white/15 cursor-pointer hover:border-primary hover:text-primary hover:shadow-[0_0_10px_rgba(248,69,101,0.3)] hover:-translate-y-1"
                            }`}
                          >
                            {seatId}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-10">Phòng chiếu này chưa có sơ đồ ghế.</div>
              )}
            </div>

            {/* Seat Legend */}
            <div className="flex flex-wrap items-center justify-center gap-6 mt-6 p-4 rounded-xl bg-black/40 border border-white/5">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-white/5 border border-white/20"></div>
                <span className="text-xs font-medium">Trống</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-yellow-500/20 border border-yellow-500/50"></div>
                <span className="text-xs font-medium text-yellow-400">Ghế VIP</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-primary border border-primary shadow-[0_0_10px_rgba(248,69,101,0.5)]"></div>
                <span className="text-xs font-medium text-white">Đang chọn</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-white/5 border border-white/5 opacity-50"></div>
                <span className="text-xs font-medium">Đã đặt</span>
              </div>
            </div>
          </div>
        </div>

        {/* STEP 3: BẮP & NƯỚC (F&B / Concessions) */}
        {selectedSeats.length > 0 && selectedTime && (
          <div className="w-full max-w-4xl mt-12 p-6 md:p-8 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl transition-all animate-fadeIn">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-2 tracking-wide flex items-center gap-3">
              <span className="bg-white/10 text-primary border border-primary/30 w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-[0_0_10px_rgba(248,69,101,0.2)]">3</span>
              <UtensilsCrossedIcon className="w-6 h-6 text-primary" />
              Chọn Bắp & Nước (F&B)
            </h2>
            <p className="text-gray-400 text-sm mb-6 ml-11">
              Thưởng thức bắp rang thơm giòn và nước ngọt mát lạnh kèm suất chiếu của bạn.
            </p>

            {concessionsLoading ? (
              <div className="py-8 text-center text-gray-400">Đang tải danh sách combo...</div>
            ) : concessionsList.length === 0 ? (
              <div className="py-8 text-center text-gray-500 bg-white/5 rounded-2xl border border-white/5">
                Hiện tại cụm rạp chưa có bắp nước bán kèm.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {concessionsList.map((item) => {
                  const qty = selectedConcessions[item._id] || 0;
                  return (
                    <div
                      key={item._id}
                      className={`flex flex-col justify-between p-4 rounded-2xl border transition-all duration-300 ${
                        qty > 0
                          ? "bg-primary/10 border-primary/60 shadow-[0_0_20px_rgba(248,69,101,0.2)]"
                          : "bg-white/5 border-white/10 hover:border-white/20"
                      }`}
                    >
                      <div className="flex gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center shrink-0">
                            <UtensilsCrossedIcon className="w-6 h-6 text-primary opacity-60" />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm text-white line-clamp-1">{item.name}</h4>
                          <p className="text-[11px] text-gray-400 line-clamp-2 mt-0.5 min-h-[28px]">
                            {item.description || "Combo bắp nước chuẩn rạp"}
                          </p>
                          <span className="text-xs font-bold text-primary block mt-1">
                            {item.price.toLocaleString("vi-VN")} đ
                          </span>
                        </div>
                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center justify-end gap-3 mt-4 pt-3 border-t border-white/10">
                        {qty > 0 && (
                          <button
                            type="button"
                            onClick={() => handleUpdateConcession(item._id, -1)}
                            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition active:scale-95"
                          >
                            <MinusIcon className="w-4 h-4" />
                          </button>
                        )}
                        {qty > 0 && <span className="font-bold text-white text-sm w-4 text-center">{qty}</span>}
                        <button
                          type="button"
                          onClick={() => handleUpdateConcession(item._id, 1)}
                          className={`h-8 px-3 rounded-full flex items-center justify-center gap-1.5 text-xs font-medium transition active:scale-95 ${
                            qty > 0
                              ? "bg-primary text-white shadow-[0_0_10px_rgba(248,69,101,0.5)]"
                              : "bg-white/10 hover:bg-white/20 text-gray-200"
                          }`}
                        >
                          <PlusIcon className="w-3.5 h-3.5" />
                          {qty === 0 ? "Thêm" : ""}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STEP 4: MÃ GIẢM GIÁ (VOUCHER) */}
        {selectedSeats.length > 0 && selectedTime && (
          <div className="w-full max-w-4xl mt-8 p-6 md:p-8 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl transition-all animate-fadeIn">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-2 tracking-wide flex items-center gap-3">
              <span className="bg-white/10 text-primary border border-primary/30 w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-[0_0_10px_rgba(248,69,101,0.2)]">4</span>
              <TicketPercentIcon className="w-6 h-6 text-primary" />
              Mã Giảm Giá / Khuyến Mãi
            </h2>
            <p className="text-gray-400 text-sm mb-6 ml-11">
              Nhập mã ưu đãi hoặc mã hoàn tiền (nếu có) để được khấu trừ vào đơn hàng.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Nhập mã voucher (VD: CINEGO50K, RF123456...)"
                  value={voucherCodeInput}
                  disabled={!!appliedVoucher}
                  onChange={(e) => setVoucherCodeInput(e.target.value.toUpperCase())}
                  className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-sm font-mono uppercase tracking-wider text-white placeholder-gray-500 focus:outline-none focus:border-primary transition disabled:opacity-50"
                />
              </div>

              {appliedVoucher ? (
                <button
                  type="button"
                  onClick={handleRemoveVoucher}
                  className="px-6 py-3.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 transition"
                >
                  <XIcon className="w-4 h-4" />
                  Hủy áp dụng
                </button>
              ) : (
                <button
                  type="button"
                  disabled={verifyingVoucher}
                  onClick={() => handleApplyVoucher()}
                  className="px-8 py-3.5 bg-primary hover:bg-primary/90 text-white rounded-2xl text-sm font-medium shadow-[0_0_15px_rgba(248,69,101,0.3)] transition active:scale-95 disabled:opacity-50"
                >
                  {verifyingVoucher ? "Đang kiểm tra..." : "Áp dụng"}
                </button>
              )}
            </div>

            {/* Applied Voucher Success Message */}
            {appliedVoucher && (
              <div className="mt-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs sm:text-sm text-emerald-400">
                <div className="flex items-center gap-2">
                  <CheckIcon className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>
                    Đã áp dụng mã <strong className="font-mono">{appliedVoucher.code}</strong>: Giảm{" "}
                    <strong>{appliedVoucher.discountAmount.toLocaleString("vi-VN")} đ</strong>
                  </span>
                </div>
              </div>
            )}

            {/* Quick Available Vouchers Suggestions */}
            {!appliedVoucher && availableVouchers.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <span className="text-xs text-gray-400 block mb-2 font-medium">Voucher khả dụng cho bạn:</span>
                <div className="flex flex-wrap gap-2">
                  {availableVouchers.slice(0, 3).map((v) => (
                    <button
                      key={v._id}
                      type="button"
                      onClick={() => handleApplyVoucher(v.code)}
                      className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/40 text-xs text-gray-300 hover:text-white flex items-center gap-1.5 transition"
                    >
                      <SparklesIcon className="w-3.5 h-3.5 text-primary" />
                      <span className="font-mono font-bold text-primary">{v.code}</span>
                      <span>({v.discountType === "percentage" ? `-${v.discountValue}%` : `-${v.discountValue.toLocaleString("vi-VN")}đ`})</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: THÔNG TIN KHÁCH HÀNG & TỔNG KẾT ĐƠN HÀNG */}
        {selectedSeats.length > 0 && selectedTime && (
          <div className="w-full max-w-4xl mt-8 grid grid-cols-1 md:grid-cols-2 gap-8" id="contactInfo">
            {/* Customer Contact Info */}
            <div className="p-6 md:p-8 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl">
              <h2 className="text-lg md:text-xl font-bold text-white mb-6 tracking-wide flex items-center gap-2">
                Thông tin người nhận vé
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full px-4 py-3 border rounded-xl bg-white/5 border-white/10 focus:border-primary focus:bg-white/10 outline-none text-white text-sm font-medium transition placeholder:text-gray-600"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Số điện thoại * (Nhận mã QR vé)
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0901234567"
                    className="w-full px-4 py-3 border rounded-xl bg-white/5 border-white/10 focus:border-primary focus:bg-white/10 outline-none text-white text-sm font-medium transition placeholder:text-gray-600"
                  />
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="p-6 md:p-8 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl flex flex-col justify-between">
              <div>
                <h2 className="text-lg md:text-xl font-bold text-white mb-5 tracking-wide flex items-center gap-2">
                  <TicketPlus className="w-5 h-5 text-primary" /> Chi tiết thanh toán
                </h2>

                <div className="space-y-2.5 text-sm text-gray-300">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Ghế đã chọn:</span>
                    <span className="font-medium text-white bg-white/10 px-2.5 py-0.5 rounded-lg border border-white/5">
                      {selectedSeats.join(", ")}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Tiền vé ({selectedSeats.length} vé):</span>
                    <span className="font-medium text-white">{seatTotal.toLocaleString("vi-VN")} đ</span>
                  </div>

                  {concessionTotal > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Bắp & Nước (F&B):</span>
                      <span className="font-medium text-white">{concessionTotal.toLocaleString("vi-VN")} đ</span>
                    </div>
                  )}

                  {discountAmount > 0 && (
                    <div className="flex justify-between items-center text-emerald-400">
                      <span>Mã giảm giá ({appliedVoucher?.code}):</span>
                      <span>-{discountAmount.toLocaleString("vi-VN")} đ</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-white/10 flex justify-between items-center">
                <span className="text-base font-bold text-white">Tổng cộng:</span>
                <span className="text-2xl font-black text-primary">
                  {grandTotal.toLocaleString("vi-VN")} VNĐ
                </span>
              </div>
            </div>
          </div>
        )}

        {/* CTA Button */}
        {selectedSeats.length > 0 && selectedTime && (
          <button
            onClick={bookTickets}
            disabled={isSubmitting}
            className="group flex items-center justify-center gap-2 w-full max-w-lg px-8 py-4 mt-8 mb-12 text-base font-medium tracking-wide transition-all duration-300 rounded-full cursor-pointer bg-primary text-white hover:bg-white hover:text-black shadow-[0_0_20px_rgba(248,69,101,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] active:scale-95 disabled:opacity-50"
          >
            <span>{isSubmitting ? "Đang xử lý đặt vé..." : "Tiến hành Thanh toán"}</span>
            <ArrowRightIcon strokeWidth={3} className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        )}
      </div>
    </div>
  ) : (
    <Loading />
  );
};

export default SeatLayout;
