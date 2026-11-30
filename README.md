# Cinego - Nền tảng Đặt vé Xem phim trực tuyến

**Cinego** là một nền tảng đặt vé xem phim trực tuyến hiện đại, hỗ trợ người dùng xem thông tin phim, đặt vé, chọn ghế, mua combo bắp nước, áp dụng voucher giảm giá, thanh toán qua mã VietQR, và xem lịch sử đặt vé.

## 🚀 Công nghệ sử dụng

Dự án được xây dựng với kiến trúc Client-Server (MERN stack).

### Frontend (Client)
- **React 19 (Vite):** Framework xây dựng giao diện người dùng tối ưu và hiệu năng cao.
- **Tailwind CSS v4:** Framework CSS hiện đại, responsive toàn diện (Điện thoại, Tablet, Desktop).
- **Custom Auth & Google OAuth 2.0 (`@react-oauth/google`):** Hệ thống xác thực độc lập, vừa hỗ trợ đăng nhập 1-click bằng Google, vừa hỗ trợ tài khoản Email & Mật khẩu truyền thống (không phụ thuộc bên thứ 3).
- **React Router Dom v7:** Xử lý điều hướng trang (Routing).
- **Context API:** Quản lý trạng thái xác thực, giỏ vé, suất chiếu và phim yêu thích.
- **Lucide React:** Icon hiện đại cho giao diện.
- **HTML5-QRCode:** Quét mã QR soát vé tại quầy bằng camera trực tiếp.
- **Recharts:** Biểu đồ doanh thu và thống kê trực quan cho Admin.

### Backend (Server)
- **Node.js & Express 5:** Môi trường thực thi và Framework Backend.
- **MongoDB & Mongoose:** Cơ sở dữ liệu NoSQL và ODM (Object Data Modeling).
- **JWT (JSON Web Token) & Bcrypt:** Mã hóa mật khẩu bảo mật và xác thực phân quyền qua token.
- **Google Auth Library:** Xác thực ID Token trực tiếp từ Google OAuth Server.
- **Cloudinary:** Lưu trữ và quản lý hình ảnh.
- **Inngest:** Quản lý background jobs (tác vụ nền, tự động nhả ghế quá hạn, crawl phim TMDB định kỳ).
- **Cors, Dotenv:** Các tiện ích cho server.

---

## 📂 Cấu trúc thư mục

```
e:\QuickShow-Movie-Theater-Booking-Platform
├── client/           # Chứa mã nguồn Frontend (React)
│   ├── src/
│   │   ├── components/ # Các UI components dùng chung (Navbar, AuthModal, UserDropdown...)
│   │   ├── pages/      # Các trang (Home, Movies, SeatLayout, PaymentQR, Concessions, MyBookings...)
│   │   ├── context/    # AppContext quản lý Auth JWT và dữ liệu toàn cục
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
├── server/           # Chứa mã nguồn Backend (Node.js/Express)
│   ├── controllers/  # Xử lý logic các API (auth, booking, admin, room, concession, voucher...)
│   ├── models/       # Định nghĩa Schema MongoDB (User, Booking, Show, Room, Concession, Voucher...)
│   ├── middleware/   # Middleware xác thực JWT (protectUser, protectAdmin)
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
PORT=5000
MONGODB_URI=...

# JWT Secret & Google OAuth
JWT_SECRET=your_jwt_secret_key
GOOGLE_CLIENT_ID=613158186750-l2uu2o5rfduoabkdiqkkl9d74q2tif89.apps.googleusercontent.com

# Thông tin Cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# TMDB API Key
TMDB_API_KEY=...

# Thông tin tài khoản ngân hàng nhận tiền
PAYMENT_BANK_ID=MB
PAYMENT_ACCOUNT_NO=...
PAYMENT_ACCOUNT_NAME=...
```

Tạo file `.env` trong thư mục `client/` và cung cấp:
```env
VITE_BASE_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=613158186750-l2uu2o5rfduoabkdiqkkl9d74q2tif89.apps.googleusercontent.com
VITE_CURRENCY='VNĐ'
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/original
```

### 3. Cài đặt Dependencies

**Terminal 1 (Backend):**
```bash
cd server
npm install
npm run server   # Khởi chạy bằng nodemon (Mặc định chạy ở cổng 5000)
```

**Terminal 2 (Frontend):**
```bash
cd client
npm install
npm run dev      # Khởi chạy Vite Dev Server tại http://localhost:5173
```

---

### 🔑 Tài khoản Admin dùng để kiểm thử (Test Account)

Dành cho việc đăng nhập và kiểm tra toàn bộ tính năng quản trị:
- **Email:** `admin@cinego.vn`
- **Mật khẩu:** `CineGoAdmin@2026!`
- **Hoặc đăng nhập 1-Click bằng Google:** Sử dụng tài khoản Google được ủy quyền quản trị.
- **Quyền hạn:** `Administrator` (Full quyền quản trị Dashboard, Phòng chiếu, Suất chiếu, Bắp nước F&B, Voucher, Soát vé).

> 💡 *Hệ thống đã có sẵn nút "Điền nhanh Admin test" ở form đăng nhập giúp bạn điền tự động trong 1 click.*

---

## ✨ Các tính năng chính
- **Hệ thống Xác thực Người dùng Tự code (Custom Auth)**:
  - Hỗ trợ đăng nhập 1-click qua **Google Sign-In**.
  - Đăng ký / Đăng nhập thường qua **Email & Mật khẩu** được mã hóa bằng **Bcrypt**.
  - Quản lý phiên làm việc bằng **JWT**, lưu trữ an toàn, tự động cấp quyền Admin.
- **Hiển thị danh sách Phim, chi tiết Phim, Suất chiếu** tự động đồng bộ theo TMDB API.
- **Khóa ghế nguyên tử (Atomic Concurrency Lock)**: Ngăn chặn triệt để tình trạng hai người cùng đặt một ghế cùng lúc.
- **Bán kèm Bắp & Nước (F&B / Concessions)**:
  - Khách hàng chọn thêm combo bắp nước trực tiếp trước khi chuyển sang thanh toán.
  - Quản trị viên thêm, sửa, ngưng bán và điều chỉnh giá từng món/combo trong trang Admin.
- **Hệ thống Mã Khuyến mãi & Voucher**:
  - Hỗ trợ giảm theo % hoặc giảm số tiền cố định (VNĐ) với điều kiện đơn tối thiểu và thời hạn áp dụng.
  - Gợi ý voucher khả dụng và kiểm tra tức thì tại trang đặt vé.
  - Trang quản trị Admin quản lý toàn bộ chiến dịch voucher.
- **Chính sách Hoàn vé Tự động (Refund Policy)**:
  - Khách hàng được tự động hủy vé đã thanh toán trước giờ chiếu (ít nhất 60 phút).
  - Hoàn từ 80% đến 100% giá trị vé dưới dạng mã Voucher hoàn tiền cá nhân có hạn dùng 30 ngày.
  - Tự động nhả lại ghế trống cho khách khác.
- **Thanh toán tự động qua mã VietQR** (SePay Webhook & fallback kiểm tra tự động).
- **Xem lịch sử đặt vé cá nhân (My Bookings)** kèm mã QR vé và mã voucher hoàn tiền.
- **Quản trị Admin toàn diện**: Thống kê doanh thu, tỷ lệ lấp đầy, quản lý phòng chiếu động, quét mã QR soát vé tại cửa bằng camera.
- **Tối ưu Responsive**: Trải nghiệm mượt mà trên cả điện thoại (iOS, Android), máy tính bảng (iPad) và laptop/máy tính bàn.

---

## 👨‍💻 Tác giả
Dự án được xây dựng và phát triển cho nền tảng Đặt vé Xem phim Trực tuyến CineGo.
