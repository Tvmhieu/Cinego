import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "cinego_jwt_secret_key_2026";

export const protectUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.token;
    if (!authHeader) {
      return res.status(401).json({ success: false, message: "Vui lòng đăng nhập" });
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      return res.status(401).json({ success: false, message: "Token không hợp lệ" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    // Backwards compatibility with req.auth().userId
    req.auth = () => ({ userId: decoded.id });

    return next();
  } catch (error) {
    console.error("Auth error:", error.message);
    return res.status(401).json({ success: false, message: "Phiên đăng nhập hết hạn hoặc không hợp lệ" });
  }
};

export const protectAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.token;
    if (!authHeader) {
      return res.status(401).json({ success: false, message: "Vui lòng đăng nhập" });
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      return res.status(401).json({ success: false, message: "Token không hợp lệ" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    req.auth = () => ({ userId: decoded.id });

    // Double-check with database for security
    const user = await User.findById(decoded.id);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Bạn không có quyền truy cập trang quản trị" });
    }

    return next();
  } catch (error) {
    console.error("Admin auth error:", error.message);
    return res.status(401).json({ success: false, message: "Không có quyền truy cập" });
  }
};
