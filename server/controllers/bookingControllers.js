import { inngest } from "../inngest/index.js";
import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import Concession from "../models/Concession.js";
import Voucher from "../models/Voucher.js";
import User from "../models/User.js";
import {
  sendBookingConfirmationEmail,
  sendBookingCancellationEmail,
} from "../utils/sendEmail.js";

export const createBooking = async (req, res) => {
  let reservedSeats = false;
  let showToRevert = null;
  const { userId } = req.auth();
  const { showId, selectedSeats, customerName, customerPhone, concessions, voucherCode } = req.body;

  try {
    if (!customerName || !customerPhone) {
      return res.json({ success: false, message: "Vui lòng nhập họ tên và số điện thoại" });
    }

    if (!selectedSeats || !Array.isArray(selectedSeats) || selectedSeats.length === 0) {
      return res.json({ success: false, message: "Vui lòng chọn ít nhất một ghế" });
    }

    // 1. Fetch Show and populate Room & Movie
    const showData = await Show.findById(showId).populate("movie").populate("room");
    if (!showData || showData.isCancelled) {
      return res.json({ success: false, message: "Suất chiếu không tồn tại hoặc đã bị hủy" });
    }

    // 2. ATOMIC LOCK / CONCURRENCY CHECK:
    // Build atomic query: ALL selectedSeats must not exist in occupiedSeats
    const seatQuery = {
      _id: showId,
      isCancelled: { $ne: true },
    };
    selectedSeats.forEach((seat) => {
      seatQuery[`occupiedSeats.${seat}`] = { $exists: false };
    });

    const seatUpdate = { $set: {} };
    selectedSeats.forEach((seat) => {
      seatUpdate.$set[`occupiedSeats.${seat}`] = userId;
    });

    const updatedShow = await Show.findOneAndUpdate(seatQuery, seatUpdate, { new: true });
    if (!updatedShow) {
      return res.json({
        success: false,
        message: "Một hoặc nhiều ghế bạn chọn vừa có người khác đặt. Vui lòng chọn ghế khác!",
      });
    }

    // Flag for rollback in case of error downstream
    reservedSeats = true;
    showToRevert = showId;

    // 3. Calculate Seat Amount (taking into account room layout seat multipliers)
    let seatAmount = 0;
    if (showData.room && showData.room.layout) {
      selectedSeats.forEach((seatId) => {
        let seatFound = false;
        for (const row of showData.room.layout) {
          const seat = row.seats.find((s) => s.id === seatId);
          if (seat) {
            seatAmount += showData.showPrice * (seat.priceMultiplier || 1);
            seatFound = true;
            break;
          }
        }
        if (!seatFound) {
          seatAmount += showData.showPrice;
        }
      });
    } else {
      seatAmount = showData.showPrice * selectedSeats.length;
    }

    // 4. Calculate Concessions (Bắp & Nước)
    let concessionAmount = 0;
    const bookingConcessions = [];

    if (Array.isArray(concessions) && concessions.length > 0) {
      for (const item of concessions) {
        if (item.quantity > 0) {
          const dbItem = await Concession.findById(item.id || item.item);
          if (dbItem && dbItem.isActive) {
            const itemTotal = dbItem.price * item.quantity;
            concessionAmount += itemTotal;
            bookingConcessions.push({
              item: dbItem._id,
              name: dbItem.name,
              price: dbItem.price,
              quantity: item.quantity,
            });
          }
        }
      }
    }

    const subtotal = seatAmount + concessionAmount;

    // 5. Apply Voucher / Coupon (if provided)
    let discountAmount = 0;
    let appliedVoucher = null;

    if (voucherCode && voucherCode.trim()) {
      const cleanCode = voucherCode.trim().toUpperCase();
      const voucher = await Voucher.findOne({ code: cleanCode, isActive: true });

      if (voucher) {
        const now = new Date();
        const isValidDate = voucher.startDate <= now && voucher.endDate >= now;
        const hasRemainingUsage = voucher.usedCount < voucher.usageLimit;
        const isTargetUserValid = !voucher.targetUser || voucher.targetUser === userId;
        const meetsMinOrder = subtotal >= (voucher.minOrderAmount || 0);

        if (isValidDate && hasRemainingUsage && isTargetUserValid && meetsMinOrder) {
          if (voucher.discountType === "percentage") {
            discountAmount = Math.round((subtotal * voucher.discountValue) / 100);
            if (voucher.maxDiscount > 0 && discountAmount > voucher.maxDiscount) {
              discountAmount = voucher.maxDiscount;
            }
          } else {
            discountAmount = voucher.discountValue;
          }

          discountAmount = Math.min(discountAmount, subtotal);

          // Increment voucher usage
          voucher.usedCount += 1;
          await voucher.save();

          appliedVoucher = {
            code: voucher.code,
            discountAmount,
          };
        }
      }
    }

    const finalAmount = Math.max(0, subtotal - discountAmount);
    const bookingCode = "DH" + Math.floor(100000 + Math.random() * 900000);

    // 6. Create Booking Record
    const booking = await Booking.create({
      user: userId,
      show: showId,
      amount: finalAmount,
      seatAmount,
      concessionAmount,
      discountAmount,
      bookedSeats: selectedSeats,
      concessions: bookingConcessions,
      voucher: appliedVoucher,
      bookingCode,
      isPaid: false,
      customerName,
      customerPhone,
    });

    // 7. Schedule Inngest check if configured
    try {
      if (process.env.INNGEST_EVENT_KEY && process.env.INNGEST_EVENT_KEY !== "your_inngest_event_key") {
        await inngest.send({
          name: "app/checkpayment",
          data: {
            bookingId: booking._id.toString(),
          },
        });
      }
    } catch (err) {
      console.warn("Inngest not available, falling back to internal auto-cleanup");
    }

    res.json({ success: true, bookingId: booking._id });
  } catch (error) {
    // Rollback reserved seats if booking creation failed
    if (reservedSeats && showToRevert) {
      try {
        const rollbackShow = await Show.findById(showToRevert);
        if (rollbackShow) {
          selectedSeats.forEach((seat) => {
            delete rollbackShow.occupiedSeats[seat];
          });
          rollbackShow.markModified("occupiedSeats");
          await rollbackShow.save();
        }
      } catch (e) {
        console.error("Rollback error:", e);
      }
    }

    console.error("createBooking error:", error);
    res.json({ success: false, message: error.message });
  }
};

export const getOccupiedSeats = async (req, res) => {
  try {
    const { showId } = req.params;
    const showData = await Show.findById(showId);

    if (!showData) {
      return res.json({ success: false, message: "Show not found" });
    }

    const occupiedSeats = Object.keys(showData.occupiedSeats || {});

    res.json({ success: true, occupiedSeats });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to get booking details by ID (for payment page)
export const getBookingById = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId)
      .populate({
        path: "show",
        populate: [{ path: "movie" }, { path: "room" }],
      });

    if (!booking) {
      return res.json({ success: false, message: "Không tìm thấy thông tin vé" });
    }

    // Dynamic bank info from server environment
    const paymentConfig = {
      bankId: process.env.PAYMENT_BANK_ID || "MB",
      accountNo: process.env.PAYMENT_ACCOUNT_NO || "0346118379",
      accountName: process.env.PAYMENT_ACCOUNT_NAME || "TRAN VAN MINH HIEU",
    };

    res.json({ success: true, booking, paymentConfig });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API for admin to confirm payment manually
export const confirmPayment = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { isPaid: true, paymentLink: "" },
      { new: true }
    );

    if (!booking) {
      return res.json({ success: false, message: "Booking not found" });
    }

    res.json({ success: true, message: "Payment confirmed successfully" });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API for SePay Webhook
export const sepayWebhook = async (req, res) => {
  try {
    const { transferType, content, transferAmount } = req.body;

    if (transferType !== "in" || !content) {
      return res.json({ success: true });
    }

    const match = content.match(/DH\d{6}/i);
    if (!match) {
      return res.json({ success: true, message: "No booking code found" });
    }
    const bookingCode = match[0].toUpperCase();

    const booking = await Booking.findOne({ bookingCode });
    if (!booking) {
      return res.json({ success: true, message: "Booking not found" });
    }

    if (booking.isPaid) {
      return res.json({ success: true, message: "Already paid" });
    }

    // Verify amount
    if (parseInt(transferAmount) >= booking.amount) {
      booking.isPaid = true;
      await booking.save();

      // Send confirmation email in background
      Promise.all([
        User.findById(booking.user),
        Booking.findById(booking._id).populate({ path: "show", populate: { path: "movie" } }),
      ])
        .then(([user, fullBooking]) => {
          if (user?.email && fullBooking) {
            sendBookingConfirmationEmail(user.email, fullBooking);
          }
        })
        .catch((err) => console.error("Confirmation email error:", err.message));
    }

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// API for user to cancel booking (supports automatic refund vouchers for paid tickets before show)
export const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.auth().userId;

    const booking = await Booking.findOne({ _id: bookingId, user: userId }).populate("show");

    if (!booking) {
      return res.json({ success: false, message: "Không tìm thấy vé" });
    }

    if (booking.isCancelled) {
      return res.json({ success: false, message: "Vé này đã được hủy trước đó" });
    }

    const show = await Show.findById(booking.show?._id || booking.show);

    // Case 1: Unpaid booking -> Free cancellation anytime
    if (!booking.isPaid) {
      if (show) {
        booking.bookedSeats.forEach((seat) => {
          delete show.occupiedSeats[seat];
        });
        show.markModified("occupiedSeats");
        await show.save();
      }

      // Restore voucher usage if used
      if (booking.voucher?.code) {
        await Voucher.findOneAndUpdate(
          { code: booking.voucher.code },
          { $inc: { usedCount: -1 } }
        );
      }

      booking.isCancelled = true;
      booking.cancellationReason = "Người dùng tự hủy";
      await booking.save();

      return res.json({ success: true, message: "Đã hủy vé thành công" });
    }

    // Case 2: Paid booking -> Cancellation & Refund policy
    if (!show) {
      return res.json({ success: false, message: "Không tìm thấy thông tin suất chiếu" });
    }

    const showTime = new Date(show.showDateTime).getTime();
    const now = Date.now();
    const diffMinutes = Math.floor((showTime - now) / (1000 * 60));

    if (diffMinutes < 60) {
      return res.json({
        success: false,
        message: "Chính sách: Vé đã thanh toán chỉ có thể hoàn/hủy trước giờ chiếu ít nhất 60 phút!",
      });
    }

    // Determine refund percentage:
    // >= 120 mins: 100% refund voucher
    // 60 - 120 mins: 80% refund voucher
    const refundRate = diffMinutes >= 120 ? 1.0 : 0.8;
    const refundAmount = Math.round(booking.amount * refundRate);

    // Release seats for other customers
    booking.bookedSeats.forEach((seat) => {
      delete show.occupiedSeats[seat];
    });
    show.markModified("occupiedSeats");
    await show.save();

    // Create a personalized single-use refund voucher for this user valid for 30 days
    const refundCode = "RF" + Math.floor(100000 + Math.random() * 900000);
    await Voucher.create({
      code: refundCode,
      title: `Hoàn tiền vé ${booking.bookingCode} (${Math.round(refundRate * 100)}%)`,
      description: `Mã hoàn tiền ${refundAmount.toLocaleString("vi-VN")} VNĐ do hủy vé ${booking.bookingCode}`,
      discountType: "fixed",
      discountValue: refundAmount,
      minOrderAmount: 0,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      usageLimit: 1,
      usedCount: 0,
      isActive: true,
      targetUser: userId,
    });

    booking.isCancelled = true;
    booking.cancellationReason = `Người dùng hủy vé trước giờ chiếu ${diffMinutes} phút (Hoàn ${Math.round(refundRate * 100)}% qua voucher)`;
    booking.refundVoucher = refundCode;
    booking.refundAmount = refundAmount;
    await booking.save();

    // Send cancellation email in background
    Promise.all([
      User.findById(userId),
      Booking.findById(booking._id).populate({ path: "show", populate: { path: "movie" } }),
    ])
      .then(([user, fullBooking]) => {
        if (user?.email && fullBooking) {
          sendBookingCancellationEmail(user.email, fullBooking);
        }
      })
      .catch((err) => console.error("Cancellation email error:", err.message));

    return res.json({
      success: true,
      message: `Hủy vé thành công! Bạn nhận được mã voucher hoàn tiền ${refundCode} trị giá ${refundAmount.toLocaleString("vi-VN")} VNĐ (hạn dùng 30 ngày).`,
      refundVoucher: refundCode,
      refundAmount,
    });
  } catch (error) {
    console.error("cancelBooking error:", error);
    res.json({ success: false, message: error.message });
  }
};
