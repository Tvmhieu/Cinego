import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import { sendResetPasswordEmail } from "../utils/sendEmail.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const ADMIN_EMAILS = [
  "admin@cinego.vn",
  "cvb0401v@gmail.com",
  "hoangminhyeuem1@gmail.com",
  "trantrungchien30042004@gmail.com",
  "minhhieuuzz@gmail.com",
];

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || "cinego_jwt_secret_key_2026";
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    secret,
    { expiresIn: "30d" }
  );
};

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.json({
        success: false,
        message: "Vui lòng điền đầy đủ họ tên, email và mật khẩu",
      });
    }

    if (password.length < 6) {
      return res.json({
        success: false,
        message: "Mật khẩu phải có tối thiểu 6 ký tự",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.json({
        success: false,
        message: "Email này đã được đăng ký tài khoản",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const role = ADMIN_EMAILS.includes(cleanEmail) ? "admin" : "user";

    const user = new User({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role,
      image: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=F84464&color=fff`,
    });

    await user.save();

    const token = generateToken(user);

    res.json({
      success: true,
      message: "Đăng ký thành công",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
        favourites: user.favourites || [],
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.json({ success: false, message: error.message });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({
        success: false,
        message: "Vui lòng nhập email và mật khẩu",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.json({
        success: false,
        message: "Email hoặc mật khẩu không chính xác",
      });
    }

    if (!user.password) {
      return res.json({
        success: false,
        message: "Tài khoản này được đăng nhập bằng Google. Vui lòng bấm 'Đăng nhập bằng Google'",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({
        success: false,
        message: "Email hoặc mật khẩu không chính xác",
      });
    }

    // Auto-grant admin for known admin emails if not already
    if (ADMIN_EMAILS.includes(cleanEmail) && user.role !== "admin") {
      user.role = "admin";
      await user.save();
    }

    const token = generateToken(user);

    res.json({
      success: true,
      message: "Đăng nhập thành công",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
        favourites: user.favourites || [],
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.json({ success: false, message: error.message });
  }
};

// POST /api/auth/google
export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.json({
        success: false,
        message: "Không nhận được thông tin xác thực từ Google",
      });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.json({
        success: false,
        message: "Xác thực Google không hợp lệ",
      });
    }

    const { email, name, picture, sub: googleId } = payload;
    const cleanEmail = email.trim().toLowerCase();

    let user = await User.findOne({ email: cleanEmail });

    if (user) {
      // Update image and googleId if needed
      if (!user.googleId) user.googleId = googleId;
      if (picture && (!user.image || user.image.includes("ui-avatars.com"))) {
        user.image = picture;
      }
      if (ADMIN_EMAILS.includes(cleanEmail) && user.role !== "admin") {
        user.role = "admin";
      }
      await user.save();
    } else {
      const role = ADMIN_EMAILS.includes(cleanEmail) ? "admin" : "user";
      user = new User({
        name: name || cleanEmail.split("@")[0],
        email: cleanEmail,
        image: picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || cleanEmail)}&background=F84464&color=fff`,
        role,
        googleId,
      });
      await user.save();
    }

    const token = generateToken(user);

    res.json({
      success: true,
      message: "Đăng nhập Google thành công",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
        favourites: user.favourites || [],
      },
    });
  } catch (error) {
    console.error("Google auth error:", error);
    res.json({
      success: false,
      message: "Đăng nhập Google thất bại: " + error.message,
    });
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Chưa đăng nhập" });
    }

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "Không tìm thấy người dùng" });
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error("getMe error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.json({ success: false, message: "Vui lòng nhập email" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.json({ success: false, message: "Không tìm thấy tài khoản với email này" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOtp = otp;
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    const sent = await sendResetPasswordEmail(cleanEmail, user.name, otp);
    if (!sent) {
      return res.json({
        success: false,
        message: "Không thể gửi email lúc này. Vui lòng thử lại sau.",
      });
    }

    res.json({
      success: true,
      message: "Mã xác nhận 6 số đã được gửi tới email của bạn",
    });
  } catch (error) {
    console.error("forgotPassword error:", error);
    res.json({ success: false, message: error.message });
  }
};

// POST /api/auth/reset-password
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.json({ success: false, message: "Vui lòng nhập đầy đủ thông tin" });
    }

    if (newPassword.length < 6) {
      return res.json({ success: false, message: "Mật khẩu mới phải có tối thiểu 6 ký tự" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({
      email: cleanEmail,
      resetPasswordOtp: otp.trim(),
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.json({
        success: false,
        message: "Mã xác nhận không đúng hoặc đã hết hạn",
      });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordOtp = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({
      success: true,
      message: "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.",
    });
  } catch (error) {
    console.error("resetPassword error:", error);
    res.json({ success: false, message: error.message });
  }
};
