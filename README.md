# Cinego - Nền tảng Đặt vé Xem phim trực tuyến

**Cinego** là một nền tảng đặt vé xem phim trực tuyến hiện đại (được làm lại và nâng cấp từ dự án gốc *QuickShow*), hỗ trợ người dùng xem thông tin phim, đặt vé, chọn ghế, thanh toán qua mã QR, và xem lịch sử đặt vé.

## 🚀 Công nghệ sử dụng

Dự án được xây dựng với kiến trúc Client-Server (MERN stack).

### Frontend (Client)
- **React (Vite):** Framework xây dựng giao diện người dùng.
- **Tailwind CSS:** Framework CSS tiện ích cho thiết kế nhanh và linh hoạt.
- **Clerk:** Giải pháp xác thực người dùng (Authentication).
- **React Router Dom:** Xử lý điều hướng trang (Routing).
- **Zustand / Context API (Tuỳ chọn):** Quản lý trạng thái (State management).
- **Lucide React:** Icon hiện đại cho giao diện.
- **HTML5-QRCode:** Quét mã QR.
- **Recharts:** Vẽ biểu đồ cho Admin (nếu có).

### Backend (Server)
- **Node.js & Express:** Môi trường thực thi và Framework Backend.
- **MongoDB & Mongoose:** Cơ sở dữ liệu NoSQL và ODM (Object Data Modeling).
- **Clerk / Svix:** Xử lý Webhook cho xác thực người dùng.
- **Cloudinary:** Lưu trữ và quản lý hình ảnh.
- **Inngest:** Quản lý background jobs (tác vụ nền).
- **Cors, Dotenv:** Các tiện ích cho server.

---

## 📂 Cấu trúc thư mục

```
e:\QuickShow-Movie-Theater-Booking-Platform
├── client/           # Chứa mã nguồn Frontend (React)
│   ├── src/
│   │   ├── components/ # Các UI components dùng chung
│   │   ├── pages/      # Các trang (Home, Movies, Booking, PaymentQR, MyBookings...)
│   │   ├── assets/     # Hình ảnh, font chữ...
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
├── server/           # Chứa mã nguồn Backend (Node.js/Express)
│   ├── controllers/  # Xử lý logic cho các API (show, booking, movie...)
│   ├── models/       # Định nghĩa Schema cho MongoDB
│   ├── routes/       # Khai báo các API endpoints
│   ├── server.js     # Điểm bắt đầu (entry point) của server
│   ├── package.json
│   └── .env          # Biến môi trường
├── README.md         # File tài liệu dự án
└── .gitignore
```

---

## 🛠 Hướng dẫn cài đặt và chạy dự án

### 1. Yêu cầu hệ thống
- Node.js (phiên bản từ 18.x trở lên)
- MongoDB (Local hoặc MongoDB Atlas)
- Git

### 2. Cài đặt các biến môi trường
Tạo file `.env` trong thư mục `server/` và cung cấp các thông tin sau:
```env
PORT=...
MONGODB_URI=...

# Thông tin Clerk
CLERK_SECRET_KEY=...
CLERK_WEBHOOK_SECRET=...

# Thông tin Cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

Tạo file `.env.local` trong thư mục `client/` và cung cấp:
```env
VITE_CLERK_PUBLISHABLE_KEY=...
```

### 3. Cài đặt Dependencies

**Mở 2 Terminal riêng biệt cho Server và Client.**

**Terminal 1 (Backend):**
```bash
cd server
npm install
npm run server   # Khởi chạy bằng nodemon (Mặc định thường chạy ở cổng 4000 hoặc 5000)
```

**Terminal 2 (Frontend):**
```bash
cd client
npm install
npm run dev      # Khởi chạy Vite Dev Server
```

Sau đó, truy cập ứng dụng Frontend trên trình duyệt thông qua link được sinh ra bởi Vite (thường là `http://localhost:5173`).

---

### 🔑 Tài khoản Admin dùng để kiểm thử (Test Account)

Dành cho việc đăng nhập và kiểm tra toàn bộ tính năng quản trị:
- **Email:** `admin@cinego.vn`
- **Mật khẩu:** `CineGoAdmin@2026!`
- **Quyền hạn:** `Administrator` (Full quyền quản trị Dashboard, Phòng chiếu, Suất chiếu, Bắp nước F&B, Voucher, Soát vé).

---

## ✨ Các tính năng chính
- Xác thực người dùng bằng **Clerk** (Đăng nhập, Đăng ký, Phân quyền Admin).
- Hiển thị danh sách Phim, thông tin chi tiết Phim, Suất chiếu đồng bộ theo TMDB API.
- Tính năng đặt vé (Booking) và chọn vị trí ghế ngồi trực quan theo sơ đồ phòng chiếu thực tế.
- **Khóa ghế nguyên tử (Atomic Concurrency Lock)**: Ngăn chặn triệt để tình trạng hai người cùng đặt một ghế cùng lúc.
- **Bán kèm Bắp & Nước (F&B / Concessions)**:
  - Khách hàng có thể chọn thêm combo bắp nước trực tiếp trước khi thanh toán.
  - Trang quản trị Admin cho phép thêm, sửa, ngưng bán và điều chỉnh giá từng món/combo.
- **Hệ thống Mã Khuyến mãi & Voucher**:
  - Hỗ trợ giảm theo % (kèm mức trần tối đa) hoặc giảm tiền cố định (VNĐ) với điều kiện đơn tối thiểu và thời hạn áp dụng.
  - Gợi ý voucher khả dụng và kiểm tra tức thì tại trang đặt vé.
  - Trang quản trị Admin quản lý toàn bộ chiến dịch voucher.
- **Chính sách Hoàn vé Tự động (Refund Policy)**:
  - Khách hàng được tự động hủy vé đã thanh toán trước giờ chiếu (ít nhất 60 phút).
  - Hoàn từ 80% đến 100% giá trị vé dưới dạng mã Voucher hoàn tiền cá nhân có hạn dùng 30 ngày để đặt lại vé sau.
  - Tự động nhả lại ghế trống cho khách khác.
- Thanh toán tự động qua mã VietQR (SePay Webhook & fallback kiểm tra tự động).
- Xem lịch sử đặt vé cá nhân (My Bookings) kèm mã QR vé và mã voucher hoàn tiền.
- Quản trị Admin toàn diện: Thống kê doanh thu, tỷ lệ lấp đầy, quản lý phòng chiếu động, quét mã QR soát vé tại cửa bằng camera.

---

## 👨‍💻 Tác giả
Dự án được xây dựng và phát triển cho mục đích Booking Ticket Online.
