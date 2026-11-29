import Concession from "../models/Concession.js";
import Voucher from "../models/Voucher.js";

export const seedInitialData = async () => {
  try {
    const concessionCount = await Concession.countDocuments();
    if (concessionCount === 0) {
      await Concession.insertMany([
        {
          name: "Combo Couple (1 Bắp lớn + 2 Nước lớn)",
          description: "1 bắp rang bơ ngọt thượng hạng lớn + 2 ly Coca Cola 32oz mát lạnh",
          price: 89000,
          category: "combo",
          image: "https://images.unsplash.com/photo-1585647347483-22b66260dfff?w=500&q=80",
          stock: 999,
          isActive: true,
        },
        {
          name: "Combo Solo (1 Bắp vừa + 1 Nước vừa)",
          description: "1 bắp ngọt vừa giòn rụm + 1 ly nước ngọt 22oz tự chọn",
          price: 65000,
          category: "combo",
          image: "https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=500&q=80",
          stock: 999,
          isActive: true,
        },
        {
          name: "Combo Family (2 Bắp lớn + 4 Nước + 1 Snack)",
          description: "Combo siêu tiết kiệm cho gia đình và nhóm bạn 4 người",
          price: 169000,
          category: "combo",
          image: "https://images.unsplash.com/photo-1512149177596-f817c7ef5d4c?w=500&q=80",
          stock: 999,
          isActive: true,
        },
        {
          name: "Bắp Phô Mai Thượng Hạng Lớn",
          description: "Bắp rang bơ phủ bột phô mai béo ngậy chuẩn vị rạp chiếu",
          price: 55000,
          category: "popcorn",
          image: "https://images.unsplash.com/photo-1585647347483-22b66260dfff?w=500&q=80",
          stock: 999,
          isActive: true,
        },
        {
          name: "Nước ngọt Coca-Cola 32oz",
          description: "Nước ngọt có gas ướp lạnh sảng khoái",
          price: 35000,
          category: "drink",
          image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80",
          stock: 999,
          isActive: true,
        },
      ]);
      console.log("[Seed] Initial Concessions populated.");
    }

    const voucherCount = await Voucher.countDocuments({ targetUser: null });
    if (voucherCount === 0) {
      const now = new Date();
      const nextMonth = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);

      await Voucher.insertMany([
        {
          code: "CINEGO50K",
          title: "Giảm 50.000 VNĐ Đơn Từ 150.000 VNĐ",
          description: "Áp dụng cho mọi suất chiếu và combo bắp nước",
          discountType: "fixed",
          discountValue: 50000,
          minOrderAmount: 150000,
          startDate: now,
          endDate: nextMonth,
          usageLimit: 500,
          usedCount: 0,
          isActive: true,
        },
        {
          code: "CHAOBANMOI",
          title: "Giảm 20% Cho Khách Hàng Mới",
          description: "Ưu đãi chào mừng thành viên mới của Cinego (tối đa 40.000 VNĐ)",
          discountType: "percentage",
          discountValue: 20,
          maxDiscount: 40000,
          minOrderAmount: 80000,
          startDate: now,
          endDate: nextMonth,
          usageLimit: 1000,
          usedCount: 0,
          isActive: true,
        },
        {
          code: "POPCORN10",
          title: "Giảm 10% Toàn Bộ Đơn Hàng",
          description: "Áp dụng giảm 10% không giới hạn đơn hàng",
          discountType: "percentage",
          discountValue: 10,
          maxDiscount: 30000,
          minOrderAmount: 0,
          startDate: now,
          endDate: nextMonth,
          usageLimit: 500,
          usedCount: 0,
          isActive: true,
        },
      ]);
      console.log("[Seed] Initial Vouchers populated.");
    }
  } catch (error) {
    console.error("[Seed Error]", error.message);
  }
};
