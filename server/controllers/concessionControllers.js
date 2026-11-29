import Concession from "../models/Concession.js";

// Lấy danh sách bắp nước đang hoạt động (Public / User)
export const getAllConcessions = async (req, res) => {
  try {
    const concessions = await Concession.find({ isActive: true }).sort({ category: 1, price: 1 });
    res.json({ success: true, concessions });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Lấy toàn bộ danh sách cho Admin (kể cả món ẩn)
export const getAdminConcessions = async (req, res) => {
  try {
    const concessions = await Concession.find({}).sort({ createdAt: -1 });
    res.json({ success: true, concessions });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Thêm món bắp nước mới (Admin)
export const addConcession = async (req, res) => {
  try {
    const { name, description, price, category, image, stock } = req.body;

    if (!name || price === undefined) {
      return res.json({ success: false, message: "Vui lòng nhập tên và giá sản phẩm" });
    }

    const newConcession = await Concession.create({
      name,
      description: description || "",
      price: Number(price),
      category: category || "combo",
      image: image || "",
      stock: stock !== undefined ? Number(stock) : 999,
      isActive: true,
    });

    res.json({ success: true, message: "Thêm sản phẩm bắp nước thành công!", concession: newConcession });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Cập nhật món bắp nước (Admin)
export const updateConcession = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category, image, stock, isActive } = req.body;

    const updated = await Concession.findByIdAndUpdate(
      id,
      {
        name,
        description,
        price: price !== undefined ? Number(price) : undefined,
        category,
        image,
        stock: stock !== undefined ? Number(stock) : undefined,
        isActive,
      },
      { new: true }
    );

    if (!updated) {
      return res.json({ success: false, message: "Không tìm thấy sản phẩm" });
    }

    res.json({ success: true, message: "Cập nhật sản phẩm thành công!", concession: updated });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Xóa sản phẩm (Soft delete)
export const deleteConcession = async (req, res) => {
  try {
    const { id } = req.params;
    await Concession.findByIdAndUpdate(id, { isActive: false });
    res.json({ success: true, message: "Sản phẩm đã được ngưng kinh doanh!" });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};
