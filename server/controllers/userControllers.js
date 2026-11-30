import Booking from "../models/Booking.js";
import Movie from "../models/Movie.js";
import User from "../models/User.js";

// API Controller Function to Get User Bookings
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user?.id || req.auth?.().userId;
    const bookings = await Booking.find({ user: userId })
      .populate({
        path: "show",
        populate: { path: "movie" },
      })
      .sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API Controller Function to Update Favourite Movie
export const updateFavourite = async (req, res) => {
  try {
    const { movieId } = req.body;
    const userId = req.user?.id || req.auth?.().userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.json({ success: false, message: "Không tìm thấy người dùng" });
    }

    if (!user.favourites) {
      user.favourites = [];
    }

    const index = user.favourites.indexOf(movieId);
    if (index === -1) {
      user.favourites.push(movieId);
    } else {
      user.favourites.splice(index, 1);
    }

    await user.save();

    res.json({
      success: true,
      message: "Cập nhật danh sách yêu thích thành công",
      favourites: user.favourites,
    });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API Controller Function to Get Favourite Movies
export const getFavourites = async (req, res) => {
  try {
    const userId = req.user?.id || req.auth?.().userId;
    const user = await User.findById(userId);
    const favourites = user?.favourites || [];

    const movies = await Movie.find({ _id: { $in: favourites } });

    res.json({ success: true, movies });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};
