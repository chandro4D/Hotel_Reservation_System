const nodemailer = require("nodemailer");
const Booking = require("../models/Booking");

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });

const getTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error("Email is not configured. Check SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
};

const buildEmail = (booking, type) => {
  const guestName = escapeHtml(booking.user?.name || "Guest");
  const roomType = escapeHtml(booking.room?.roomType || "Reserved room");
  const roomNumber = escapeHtml(booking.room?.roomNumber || "N/A");
  const checkIn = formatDate(booking.checkIn);
  const checkOut = formatDate(booking.checkOut);
  const amount = `BDT ${Number(booking.totalPrice).toLocaleString("en-BD", { minimumFractionDigits: 2 })}`;
  const bookingId = escapeHtml(booking._id);

  const common = `
    <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#1f2937;line-height:1.6">
      <div style="background:#0e2a4a;padding:24px;color:white">
        <h1 style="margin:0;color:#c9a45c">Dream Hotel</h1>
        <p style="margin:6px 0 0">Hotel reservation notification</p>
      </div>
      <div style="padding:24px;background:#ffffff">
        <p>Dear ${guestName},</p>
        <p>{{MESSAGE}}</p>
        <h3 style="color:#0e2a4a">Booking details</h3>
        <table style="width:100%;border-collapse:collapse">
          <tr><td style="padding:8px;border-bottom:1px solid #eee">Booking ID</td><td style="padding:8px;border-bottom:1px solid #eee">${bookingId}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee">Room</td><td style="padding:8px;border-bottom:1px solid #eee">${roomType} (${roomNumber})</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee">Check-in</td><td style="padding:8px;border-bottom:1px solid #eee">${checkIn}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee">Check-out</td><td style="padding:8px;border-bottom:1px solid #eee">${checkOut}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee">Guests</td><td style="padding:8px;border-bottom:1px solid #eee">${booking.guests}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee">Total</td><td style="padding:8px;border-bottom:1px solid #eee">${amount}</td></tr>
        </table>
        <p style="margin-top:24px">Thank you,<br/>Dream Hotel Team</p>
      </div>
    </div>`;

  const messages = {
    payment: {
      subject: "Payment received — Dream Hotel booking",
      message: "We have successfully verified your payment. Your reservation is now awaiting hotel confirmation.",
    },
    confirmed: {
      subject: "Your hotel booking is confirmed — Dream Hotel",
      message: "Good news! The hotel administrator has confirmed your reservation. We look forward to welcoming you.",
    },
    cancelled: {
      subject: "Your hotel booking has been cancelled — Dream Hotel",
      message: "Your reservation has been cancelled. If you have already paid, please contact the hotel team regarding the refund process. This email does not mean a refund has been processed.",
    },
  };

  const selected = messages[type];
  return {
    subject: selected.subject,
    html: common.replace("{{MESSAGE}}", selected.message),
    text: `${selected.message}\nBooking ID: ${booking._id}\nRoom: ${roomType} (${roomNumber})\nCheck-in: ${checkIn}\nCheck-out: ${checkOut}\nTotal: ${amount}`,
  };
};

const EMAIL_FIELDS = {
  payment: { status: "paymentEmailStatus", sentAt: "paymentEmailSentAt" },
  confirmed: { status: "confirmationEmailStatus", sentAt: "confirmationEmailSentAt" },
  cancelled: { status: "cancellationEmailStatus", sentAt: "cancellationEmailSentAt" },
};

/**
 * Claim an email notification atomically before sending it. A previously sent
 * or currently-sending notification is not sent again on a duplicate callback.
 */
const sendBookingEmailOnce = async (bookingId, type) => {
  const fields = EMAIL_FIELDS[type];
  if (!fields) throw new Error(`Unknown booking email type: ${type}`);

  const claimedBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      [fields.status]: { $nin: ["sent", "sending"] },
    },
    { $set: { [fields.status]: "sending" } },
    { new: true },
  )
    .populate("user", "name email")
    .populate("room", "roomType roomNumber");

  if (!claimedBooking) {
    return { sent: false, reason: "already_sent_or_in_progress" };
  }

  try {
    if (!claimedBooking.user?.email) {
      throw new Error("The booking guest does not have an email address.");
    }

    const mail = buildEmail(claimedBooking, type);
    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.MAIL_FROM || `Dream Hotel <${process.env.SMTP_USER}>`,
      to: claimedBooking.user.email,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });

    await Booking.updateOne(
      { _id: bookingId },
      { $set: { [fields.status]: "sent", [fields.sentAt]: new Date() } },
    );
    return { sent: true };
  } catch (error) {
    await Booking.updateOne(
      { _id: bookingId },
      { $set: { [fields.status]: "failed" } },
    );
    console.error(`Booking ${type} email failed:`, error.message);
    return { sent: false, reason: "send_failed", message: error.message };
  }
};

module.exports = { sendBookingEmailOnce };
