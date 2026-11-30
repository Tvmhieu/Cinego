# 🎬 CineGo — Nền tảng Đặt vé Xem phim Trực tuyến (Movie Ticket Booking Platform)

![React](https://img.shields.io/badge/React-19.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.1-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT_%2B_Google_OAuth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

**CineGo** là nền tảng thương mại điện tử đặt vé xem phim trực tuyến xây dựng theo kiến trúc **MERN Stack (MongoDB, Express.js, React, Node.js)**. Hệ thống mang đến trải nghiệm đặt vé hiện đại: chọn ghế trực quan theo thời gian thực (chống trùng ghế nguyên tử), đặt kèm bắp nước (F&B), áp dụng mã khuyến mãi (Voucher), thanh toán tự động qua mã **VietQR (SePay Webhook)**, nhận vé điện tử qua Email và chính sách hoàn vé tự động.

---

## ✨ Tính năng chính

### 👤 Khách hàng (User)
- **Xác thực tài khoản (Authentication):**
  - Đăng ký & Đăng nhập bằng Email / Mật khẩu (mã hóa `bcryptjs`, xác thực phiên bằng `JWT`).
  - Đăng nhập nhanh 1-click qua **Google OAuth 2.0** (`@react-oauth/google`).
  - **Quên mật khẩu:** Gửi mã OTP 6 số (hiệu lực 10 phút) tự động qua Email để đặt lại mật khẩu.
- **Khám phá & Tìm kiếm phim:**
  - Hiển thị phim đang chiếu, phim nổi bật (Banner), thông tin chi tiết, dàn diễn viên và xem Trailer trực tiếp (đồng bộ dữ liệu từ **TMDB API**).
  - Tìm kiếm phim theo tên và lưu danh sách **Phim yêu thích**.
- **Quy trình Đặt vé & Chọn ghế:**
  - Chọn ngày chiếu, suất chiếu và sơ đồ ghế ngồi trực quan theo từng phòng chiếu.
  - **Khóa ghế nguyên tử (Atomic Concurrency Lock):** Ngăn chặn triệt để lỗi 2 người đặt trùng 1 ghế cùng thời điểm; tự động nhả ghế nếu quá hạn thanh toán 10 phút.
  - **Bán kèm Bắp & Nước (F&B / Concessions):** Chọn thêm combo bắp rang, nước ngọt ngay trong luồng đặt vé (cùng trang danh mục `/concessions` công khai).
  - **Áp dụng Voucher:** Kiểm tra và áp dụng mã giảm giá theo `%` hoặc số tiền cố định (`VNĐ`), hiển thị gợi ý các voucher khả dụng.
- **Thanh toán & Quản lý vé:**
  - Thanh toán chuyển khoản tự động qua mã **VietQR** (tự động xác nhận qua **SePay Webhook**).
  - Tự động gửi **Vé điện tử** qua Email sau khi thanh toán thành công.
  - Xem lịch sử đặt vé (`/my-bookings`), mã QR vé để check-in tại rạp.
  - **Hủy & Hoàn vé tự động:** Cho phép hủy vé đã thanh toán trước giờ chiếu tối thiểu 60 phút (hoàn 80%–100% giá trị vé dưới dạng mã Voucher cá nhân `RFxxxxxx` có hạn dùng 30 ngày, kèm email thông báo).

### 🛡️ Quản trị viên (Admin)
- **Bảo mật phân quyền 3 lớp:** Bảo vệ route ở cả Frontend (`App.jsx`, `Layout.jsx`) và Backend (`protectAdmin` middleware kiểm tra JWT + `role === "admin"` trong MongoDB).
- **Dashboard Thống kê:**
  - Theo dõi tổng vé bán, tổng doanh thu, số suất chiếu đang mở, số phim đang chiếu.
  - Biểu đồ **Hiệu suất theo Phim (Top 10)** hỗ trợ lọc **Theo ngày / Theo tháng / Tất cả** bằng `Recharts`.
- **Quản lý Phòng chiếu & Suất chiếu:**
  - Tạo, sửa, ẩn (soft-delete) phòng chiếu; thêm suất chiếu theo phim/phòng/giá vé, hỗ trợ hủy suất chiếu (đơn lẻ hoặc hàng loạt).
- **Quản lý Banner:**
  - Bật/tắt Banner phim hiển thị trên trang chủ; tự động thống kê số suất chiếu trong **30 ngày tới** và cảnh báo các banner đã lâu không có suất chiếu.
- **Quản lý Bắp & Nước (F&B) & Voucher:**
  - CRUD đầy đủ danh mục bắp nước (combo, bắp, nước, snack), giá bán, tồn kho và trạng thái kinh doanh.
  - Tạo và quản lý chiến dịch Voucher (giảm `%` có trần tối đa hoặc giảm cố định, đơn tối thiểu, giới hạn lượt dùng, thời hạn).
- **Quản lý Vé, Người dùng & Soát vé QR:**
  - Xem danh sách đặt vé, xác nhận thanh toán thủ công hoặc hủy vé kèm lý do.
  - Quản lý danh sách người dùng và phân quyền (`user` / `admin`).
  - **Quét mã QR Soát vé (`/admin/scan`):** Sử dụng camera trực tiếp (`html5-qrcode`) để check-in vé tại cửa rạp.

---

## 🛠️ Công nghệ sử dụng (Tech Stack)

| Hạng mục | Công nghệ / Thư viện |
| :--- | :--- |
| **Frontend** | React 19, Vite 7, Tailwind CSS v4, React Router DOM v7, Axios, Lucide React, Recharts, React Hot Toast, HTML5-QRCode |
| **Backend** | Node.js, Express 5, Inngest (Background Jobs & Cron TMDB), Nodemailer (Gmail SMTP) |
| **Database** | MongoDB, Mongoose 8 |
| **Authentication** | JSON Web Token (`jsonwebtoken`), `bcryptjs`, Google OAuth 2.0 (`@react-oauth/google`, `google-auth-library`) |
| **Payment Gateway** | VietQR & SePay Webhook |
| **Media & API** | TMDB API (Thông tin phim & Poster), Cloudinary |
| **Deployment** | Vercel (Frontend & Backend), Git / GitHub |

---

## 📂 Kiến trúc thư mục (Project Structure)

```text
QuickShow-Movie-Theater-Booking-Platform/
├── client/                         # Mã nguồn Frontend (React + Vite)
│   ├── src/
│   │   ├── assets/                 # Hình ảnh, SVG, dữ liệu tĩnh
│   │   ├── components/             # UI Components dùng chung (Navbar, Footer, MovieCard, AuthModal, UserDropdown...)
│   │   │   └── admin/              # Components riêng cho Admin (AdminNavbar, AdminSideBar, AdminLogin, Title)
│   │   ├── context/                # AppContext.jsx (Quản lý Auth JWT, User, Shows, Favourites)
│   │   ├── lib/                    # Các hàm tiện ích format ngày giờ, thời lượng
│   │   ├── pages/                  # Các trang người dùng (Home, Movies, MovieDetails, SeatLayout, Concessions, PaymentQR, MyBookings...)
│   │   │   └── admin/              # Các trang quản trị (Dashboard, AddShows, ListShows, ListBookings, Rooms, ManageConcessions, ManageVouchers, ManageBanners, ScanTicket, ListUsers)
│   │   ├── App.jsx                 # Định nghĩa Route & bảo vệ Route Admin
│   │   ├── index.css               # Cấu hình Tailwind CSS v4 & Theme (#09090b, #f84565)
│   │   └── main.jsx                # Entry point bọc GoogleOAuthProvider & AppProvider
│   ├── index.html
│   └── package.json
├── server/                         # Mã nguồn Backend (Node.js + Express)
│   ├── configs/                    # Kết nối MongoDB (`db.js`)
│   ├── controllers/                # Xử lý logic nghiệp vụ (auth, booking, admin, show, room, concession, voucher, user, sepayWebhook)
│   ├── inngest/                    # Background jobs (tự động nhả ghế quá hạn 10 phút, đồng bộ phim TMDB hàng ngày)
│   ├── middleware/                 # Middleware xác thực `protectUser` & `protectAdmin` (`auth.js`)
│   ├── models/                     # Mongoose Schemas (User, Movie, Show, Room, Booking, Concession, Voucher)
│   ├── routes/                     # Khai báo API Endpoints (`/api/auth`, `/api/show`, `/api/booking`, `/api/admin`, `/api/room`, `/api/concession`, `/api/voucher`, `/api/user`)
│   ├── utils/                      # Tiện ích dùng chung (`sendEmail.js`, `seedData.js`)
│   ├── server.js                   # Entry point khởi tạo Express Server & Cron fallback
│   └── package.json
├── .gitignore
└── README.md
```

---

## 🚀 Hướng dẫn cài đặt & Chạy dự án (Getting Started)

### 1. Yêu cầu môi trường
- **Node.js:** Phiên bản `>= 18.x` (khuyến nghị Node 20+ hoặc 22+).
- **MongoDB:** Tài khoản MongoDB Atlas hoặc MongoDB cài đặt Local.
- **Git** để clone mã nguồn.

### 2. Clone mã nguồn & Cài đặt thư viện
```bash
git clone https://github.com/Tvmhieu/Cinego.git
cd Cinego
```

Cài đặt dependencies cho **Backend** và **Frontend**:
```bash
# Cài đặt Backend
cd server
npm install

# Cài đặt Frontend
cd ../client
npm install
```

### 3. Cấu hình biến môi trường (`.env`)

Tạo file `server/.env` dựa theo mẫu sau:
```env
# Cổng chạy server và URL Frontend (CORS)
PORT=5000
CLIENT_URL=http://localhost:5173

# Chuỗi kết nối MongoDB Atlas (lấy từ MongoDB Atlas > Connect > Drivers)
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/cinego

# Khóa bí mật ký JWT (tự đặt chuỗi ngẫu nhiên bảo mật)
JWT_SECRET=your_super_secret_jwt_key

# Google OAuth Client ID (lấy từ Google Cloud Console > APIs & Services > Credentials)
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

# TMDB API Read Access Token (lấy từ themoviedb.org > Settings > API)
TMDB_API_KEY=your_tmdb_bearer_token

# Cấu hình Gmail SMTP gửi email tự động (dùng App Password của tài khoản Google)
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_gmail_app_password
SENDER_EMAIL=your_gmail@gmail.com

# Thông tin tài khoản ngân hàng hiển thị mã VietQR
PAYMENT_BANK_ID=MB
PAYMENT_ACCOUNT_NO=your_bank_account_number
PAYMENT_ACCOUNT_NAME=YOUR_ACCOUNT_NAME

# Cloudinary & Inngest (nếu dùng deploy production)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
INNGEST_EVENT_KEY=your_inngest_event_key
INNGEST_SIGNING_KEY=your_inngest_signing_key
```

Tạo file `client/.env` dựa theo mẫu sau:
```env
# Đường dẫn API Backend (http://localhost:5000 khi chạy local)
VITE_BASE_URL=http://localhost:5000

# Google OAuth Client ID (giống bên server)
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

# Đơn vị tiền tệ & Base URL ảnh TMDB
VITE_CURRENCY=VNĐ
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/original
```

### 4. Chạy dự án

**Môi trường Development (mở 2 Terminal riêng biệt):**
```bash
# Terminal 1 - Chạy Backend (Nodemon)
cd server
npm run server
```

```bash
# Terminal 2 - Chạy Frontend (Vite Dev Server tại http://localhost:5173)
cd client
npm run dev
```

**Build Production:**
```bash
# Build Frontend ra thư mục client/dist
cd client
npm run build

# Chạy Server Production
cd ../server
npm start
```

---

## 🔑 Tài khoản Demo & 📸 Ảnh chụp màn hình

### Tài khoản kiểm thử (Test Accounts)
| Vai trò | Email | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@cinego.vn` | `CineGoAdmin@2026!` | Tự động khởi tạo khi server chạy lần đầu (`seedData.js`) |
| **User** | Đăng ký mới hoặc Google 1-Click | — | Có thể dùng nút **Sign in with Google** trực tiếp |

### Ảnh chụp màn hình (Screenshots)
> *Cập nhật link ảnh giao diện thực tế vào các mục dưới đây trước khi nộp báo cáo:*

- **Trang chủ (Home):**
  `![Trang chủ CineGo](link-anh-trang-chu)`
- **Trang Chọn ghế & Combo Bắp Nước (Seat Layout & F&B):**
  `![Chọn ghế và bắp nước](link-anh-chon-ghe)`
- **Trang Thanh toán VietQR (Payment QR):**
  `![Thanh toán QR](link-anh-thanh-toan)`
- **Trang Quản trị (Admin Dashboard):**
  `![Admin Dashboard](link-anh-admin-dashboard)`
