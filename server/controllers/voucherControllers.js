import Voucher from "../models/Voucher.js";

// Lấy danh sách voucher công khai cho User
export const getAvailableVouchers = async (req, res) => {
  try {
    const { userId } = req.auth?.() || {};
    const now = new Date();

    const query = {
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
      $expr: { $lt: ["$usedCount", "$usageLimit"] },
      $or: [
        { targetUser: null },
        { targetUser: { $exists: false } },
        ...(userId ? [{ targetUser: userId }] : []),
      ],
    };

    const vouchers = await Voucher.find(query).sort({ endDate: 1 });
    res.json({ success: true, vouchers });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Kiểm tra mã voucher và tính số tiền giảm giá
export const verifyVoucher = async (req, res) => {
  try {
    const { code, orderAmount } = req.body;
    const { userId } = req.auth?.() || {};

    if (!code) {
      return res.json({ success: false, message: "Vui lòng nhập mã giảm giá" });
    }

    const voucher = await Voucher.findOne({
      code: code.trim().toUpperCase(),
      isActive: true,
    });

    if (!voucher) {
      return res.json({ success: false, message: "Mã giảm giá không tồn tại hoặc đã hết hiệu lực" });
    }

    const now = new Date();
    if (voucher.startDate > now) {
      return res.json({ success: false, message: "Mã giảm giá chưa đến ngày áp dụng" });
    }
    if (voucher.endDate < now) {
      return res.json({ success: false, message: "Mã giảm giá đã hết hạn sử dụng" });
    }
    if (voucher.usedCount >= voucher.usageLimit) {
      return res.json({ success: false, message: "Mã giảm giá đã hết lượt sử dụng" });
    }
    if (voucher.targetUser && voucher.targetUser !== userId) {
      return res.json({ success: false, message: "Mã giảm giá này dành riêng cho tài khoản khác" });
    }

    const amount = Number(orderAmount) || 0;
    if (amount < (voucher.minOrderAmount || 0)) {
      return res.json({
        success: false,
        message: `Đơn hàng tối thiểu phải từ ${(voucher.minOrderAmount || 0).toLocaleString("vi-VN")} VNĐ để áp dụng mã này`,
      });
    }

    let discountAmount = 0;
    if (voucher.discountType === "percentage") {
      discountAmount = Math.round((amount * voucher.discountValue) / 100);
      if (voucher.maxDiscount > 0 && discountAmount > voucher.maxDiscount) {
        discountAmount = voucher.maxDiscount;
      }
    } else {
      discountAmount = voucher.discountValue;
    }

    // Không giảm vượt quá tổng tiền
    discountAmount = Math.min(discountAmount, amount);

    res.json({
      success: true,
      message: "Áp dụng mã giảm giá thành công!",
      voucher: {
        code: voucher.code,
        title: voucher.title,
        discountType: voucher.discountType,
        discountValue: voucher.discountValue,
        discountAmount,
      },
    });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Admin: Lấy danh sách tất cả Voucher
export const getAllVouchersAdmin = async (req, res) => {
  try {
    const vouchers = await Voucher.find({}).sort({ createdAt: -1 });
    res.json({ success: true, vouchers });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Admin: Tạo Voucher mới
export const createVoucher = async (req, res) => {
  try {
    const {
      code,
      title,
      description,
      discountType,
      discountValue,
      maxDiscount,
      minOrderAmount,
      startDate,
      endDate,
      usageLimit,
    } = req.body;

    if (!code || !title || discountValue === undefined || !endDate) {
      return res.json({ success: false, message: "Vui lòng điền đầy đủ các thông tin bắt buộc" });
    }

    const existing = await Voucher.findOne({ code: code.trim().toUpperCase() });
    if (existing) {
      return res.json({ success: false, message: "Mã giảm giá này đã tồn tại" });
    }

    const voucher = await Voucher.create({
      code: code.trim().toUpperCase(),
      title,
      description: description || "",
      discountType: discountType || "percentage",
      discountValue: Number(discountValue),
      maxDiscount: Number(maxDiscount) || 0,
      minOrderAmount: Number(minOrderAmount) || 0,
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: new Date(endDate),
      usageLimit: Number(usageLimit) || 100,
      isActive: true,
    });

    res.json({ success: true, message: "Tạo mã giảm giá thành công!", voucher });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Admin: Cập nhật Voucher
export const updateVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      discountType,
      discountValue,
      maxDiscount,
      minOrderAmount,
      startDate,
      endDate,
      usageLimit,
      isActive,
    } = req.body;

    const voucher = await Voucher.findByIdAndUpdate(
      id,
      {
        title,
        description,
        discountType,
        discountValue: discountValue !== undefined ? Number(discountValue) : undefined,
        maxDiscount: maxDiscount !== undefined ? Number(maxDiscount) : undefined,
        minOrderAmount: minOrderAmount !== undefined ? Number(minOrderAmount) : undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        usageLimit: usageLimit !== undefined ? Number(usageLimit) : undefined,
        isActive,
      },
      { new: true }
    );

    if (!voucher) {
      return res.json({ success: false, message: "Không tìm thấy mã giảm giá" });
    }

    res.json({ success: true, message: "Cập nhật mã giảm giá thành công!", voucher });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Admin: Xóa / Hủy kích hoạt Voucher
export const deleteVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    await Voucher.findByIdAndUpdate(id, { isActive: false });
    res.json({ success: true, message: "Đã ngưng áp dụng mã giảm giá này!" });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};
