import nodemailer from "nodemailer";

const createTransporter = () => {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    console.warn("[Email] SMTP_USER hoặc SMTP_PASS chưa được cấu hình. Bỏ qua gửi email.");
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
};

export const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = createTransporter();
    if (!transporter || !to) return false;

    await transporter.sendMail({
      from: `"CineGo Cinema" <${process.env.SENDER_EMAIL || process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error("[Email Error]", error.message);
    return false;
  }
};

export const sendResetPasswordEmail = async (to, name, otp) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #111114; color: #ffffff; padding: 32px; border-radius: 16px; border: 1px solid #27272a;">
      <h2 style="margin: 0 0 8px; color: #f84565; font-style: italic;">CineGo</h2>
      <p style="margin: 0 0 20px; color: #a1a1aa; font-size: 14px;">Xin chào ${name || "bạn"},</p>
      <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6;">
        Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản CineGo. Vui lòng sử dụng mã xác nhận dưới đây (có hiệu lực trong <strong>10 phút</strong>):
      </p>
      <div style="background: #18181b; border: 1px solid #3f3f46; border-radius: 12px; padding: 16px; text-align: center; margin: 20px 0;">
        <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #f84565;">${otp}</span>
      </div>
      <p style="margin: 0; color: #71717a; font-size: 12px;">
        Nếu bạn không yêu cầu đổi mật khẩu, vui lòng bỏ qua email này.
      </p>
    </div>
  `;

  return sendEmail({
    to,
    subject: "[CineGo] Mã xác nhận đặt lại mật khẩu",
    html,
  });
};

export const sendBookingConfirmationEmail = async (to, booking) => {
  const movieTitle = booking?.show?.movie?.title || "Phim CineGo";
  const showTime = booking?.show?.showDateTime
    ? new Date(booking.show.showDateTime).toLocaleString("vi-VN")
    : "Đang cập nhật";
  const seats = Array.isArray(booking?.bookedSeats) ? booking.bookedSeats.join(", ") : "";
  const amount = Number(booking?.amount || 0).toLocaleString("vi-VN");
  const bookingCode = booking?.bookingCode || booking?._id;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #111114; color: #ffffff; padding: 32px; border-radius: 16px; border: 1px solid #27272a;">
      <h2 style="margin: 0 0 8px; color: #f84565; font-style: italic;">CineGo - Vé Điện Tử</h2>
      <p style="margin: 0 0 20px; color: #a1a1aa; font-size: 14px;">
        Thanh toán thành công! Dưới đây là thông tin vé xem phim của bạn:
      </p>
      <div style="background: #18181b; border: 1px solid #27272a; border-radius: 12px; padding: 20px; font-size: 14px; line-height: 1.8;">
        <div><strong>Mã đặt vé:</strong> <span style="color: #f84565; font-family: monospace;">${bookingCode}</span></div>
        <div><strong>Phim:</strong> ${movieTitle}</div>
        <div><strong>Suất chiếu:</strong> ${showTime}</div>
        <div><strong>Ghế:</strong> ${seats}</div>
        <div><strong>Tổng thanh toán:</strong> ${amount} VNĐ</div>
      </div>
      <p style="margin: 20px 0 0; color: #71717a; font-size: 12px;">
        Vui lòng xuất trình mã đặt vé tại quầy hoặc khu vực soát vé trước giờ chiếu 15 phút. Chúc bạn xem phim vui vẻ!
      </p>
    </div>
  `;

  return sendEmail({
    to,
    subject: `[CineGo] Xác nhận vé xem phim: ${movieTitle}`,
    html,
  });
};

export const sendBookingCancellationEmail = async (to, booking) => {
  const movieTitle = booking?.show?.movie?.title || "Phim CineGo";
  const bookingCode = booking?.bookingCode || booking?._id;
  const refundBlock = booking?.refundVoucher
    ? `<div style="margin-top: 12px; padding: 12px; background: #27272a; border-radius: 8px;">
         <div><strong>Mã Voucher hoàn tiền:</strong> <span style="color: #f84565; font-family: monospace; font-size: 16px;">${booking.refundVoucher}</span></div>
         <div><strong>Giá trị hoàn:</strong> ${Number(booking.refundAmount || 0).toLocaleString("vi-VN")} VNĐ (Hạn dùng 30 ngày)</div>
       </div>`
    : "";

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #111114; color: #ffffff; padding: 32px; border-radius: 16px; border: 1px solid #27272a;">
      <h2 style="margin: 0 0 8px; color: #f84565; font-style: italic;">CineGo - Thông Báo Hủy Vé</h2>
      <p style="margin: 0 0 16px; color: #a1a1aa; font-size: 14px;">
        Vé đặt <strong>${bookingCode}</strong> (${movieTitle}) của bạn đã được hủy.
      </p>
      <div style="background: #18181b; border: 1px solid #27272a; border-radius: 12px; padding: 16px; font-size: 14px; line-height: 1.7;">
        <div><strong>Lý do:</strong> ${booking?.cancellationReason || "Theo yêu cầu"}</div>
        ${refundBlock}
      </div>
    </div>
  `;

  return sendEmail({
    to,
    subject: `[CineGo] Thông báo hủy vé ${bookingCode}`,
    html,
  });
};
