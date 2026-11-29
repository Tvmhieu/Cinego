import Room from "../models/Room.js";
import Show from "../models/Show.js";
import Booking from "../models/Booking.js";

// Add a new room
export const addRoom = async (req, res) => {
  try {
    const { name, rows, columns, layout } = req.body;

    const existingRoom = await Room.findOne({ name });
    if (existingRoom) {
      return res.json({ success: false, message: "Tên phòng đã tồn tại!" });
    }

    const room = await Room.create({
      name,
      rows,
      columns,
      layout,
    });

    res.json({ success: true, message: "Đã thêm phòng chiếu thành công!", room });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// Get all rooms
export const getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ isActive: { $ne: false } }).sort({ createdAt: -1 });
    res.json({ success: true, rooms });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// Delete room (Soft-delete & prevent data loss)
export const deleteRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    // Check if there are future shows in this room
    const upcomingShows = await Show.find({
      room: roomId,
      showDateTime: { $gte: new Date() },
      isCancelled: { $ne: true }
    });

    if (upcomingShows.length > 0) {
      const showIds = upcomingShows.map(s => s._id);
      const activeBookingsCount = await Booking.countDocuments({
        show: { $in: showIds },
        isCancelled: { $ne: true }
      });

      if (activeBookingsCount > 0) {
        return res.json({
          success: false,
          message: `Không thể xóa phòng này vì đang có ${upcomingShows.length} suất chiếu sắp tới với ${activeBookingsCount} vé đã được đặt! Vui lòng hủy các suất chiếu trước.`
        });
      }
    }

    // Soft delete room so historical reports and past bookings remain intact
    await Room.findByIdAndUpdate(roomId, { isActive: false });

    // Mark remaining active future shows as cancelled
    await Show.updateMany(
      { room: roomId, showDateTime: { $gte: new Date() } },
      { isCancelled: true, cancellationReason: "Phòng chiếu đã ngưng hoạt động" }
    );

    res.json({ success: true, message: "Phòng chiếu đã được chuyển sang trạng thái ngưng hoạt động an toàn!" });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// Update room
export const updateRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { name, layout, rows, columns } = req.body;

    const room = await Room.findByIdAndUpdate(
      roomId,
      { name, layout, rows, columns },
      { new: true }
    );

    res.json({ success: true, message: "Cập nhật phòng thành công!", room });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// Get room stats
export const getRoomStats = async (req, res) => {
  try {
    const { roomId } = req.params;
    const showCount = await Show.countDocuments({ room: roomId });
    res.json({ success: true, showCount });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};
