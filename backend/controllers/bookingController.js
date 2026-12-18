const Booking = require("../models/Booking");
const Room = require("../models/Room");
const { sendBookingEmailOnce } = require("../utils/bookingEmail");

const HOLD_MINUTES = Number(process.env.PAYMENT_HOLD_MINUTES || 20);
const populateBooking = (query) =>
  query.populate("room").populate("user", "name email");

const createBooking = async (req, res) => {
  try {
    const {
      roomId,
      checkIn,
      checkOut,
      guests,
      customerPhone,
      customerAddress,
      customerCity,
      customerPostCode,
    } = req.body;

    if (!roomId || !checkIn || !checkOut || !guests) {
      return res.status(400).json({ message: "Room, dates and guest count are required." });
    }
    if (!customerPhone?.trim() || !customerAddress?.trim() || !customerCity?.trim()) {
      return res.status(400).json({ message: "Phone, address and city are required for payment." });
    }

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: "Room not found." });

    const checkInDate = new Date(`${checkIn}T00:00:00.000Z`);
    const checkOutDate = new Date(`${checkOut}T00:00:00.000Z`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
      return res.status(400).json({ message: "Invalid check-in or check-out date." });
    }
    if (checkInDate < today || checkInDate >= checkOutDate) {
      return res.status(400).json({ message: "Choose valid future dates. Check-out must be after check-in." });
    }
    if (!Number.isInteger(Number(guests)) || Number(guests) < 1 || Number(guests) > room.capacity) {
      return res.status(400).json({ message: `Guest count must be between 1 and ${room.capacity}.` });
    }

    const now = new Date();
    const overlappingBooking = await Booking.findOne({
      room: roomId,
      checkIn: { $lt: checkOutDate },
      checkOut: { $gt: checkInDate },
      $or: [
        { status: { $in: ["pending", "confirmed"] } },
        { status: "awaiting_payment", paymentHoldExpiresAt: { $gt: now } },
      ],
    });

    if (overlappingBooking) {
      return res.status(409).json({ message: "This room is already reserved for the selected dates." });
    }

    const nights = Math.round((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const totalPrice = Number((nights * room.price).toFixed(2));
    const booking = await Booking.create({
      user: req.user._id,
      room: roomId,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests: Number(guests),
      totalPrice,
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      customerCity: customerCity.trim(),
      customerPostCode: customerPostCode?.trim() || "",
      status: "awaiting_payment",
      paymentStatus: "unpaid",
      paymentProvider: "shurjopay",
      paymentHoldExpiresAt: new Date(now.getTime() + HOLD_MINUTES * 60 * 1000),
    });

    const populatedBooking = await populateBooking(Booking.findById(booking._id));
    return res.status(201).json({
      message: "Reservation details saved. Complete payment to submit your booking.",
      booking: populatedBooking,
    });
  } catch (error) {
    console.error("Create booking error:", error);
    return res.status(500).json({ message: "Unable to create booking." });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("room")
      .sort({ createdAt: -1 });
    return res.json(bookings);
  } catch (error) {
    console.error("Get my bookings error:", error);
    return res.status(500).json({ message: "Unable to load your bookings." });
  }
};

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id }).populate("room").populate("user", "name email");
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    return res.json(booking);
  } catch (error) {
    return res.status(500).json({ message: "Unable to load booking details." });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("room")
      .sort({ createdAt: -1 });
    return res.json(bookings);
  } catch (error) {
    console.error("Get all bookings error:", error);
    return res.status(500).json({ message: "Unable to load bookings." });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "confirmed", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid booking status." });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found." });

    if (status === "confirmed" && !["paid", "not_required"].includes(booking.paymentStatus)) {
      return res.status(400).json({ message: "This booking cannot be confirmed until payment is verified." });
    }
    if (booking.status === "awaiting_payment" && status === "pending" && booking.paymentStatus !== "paid") {
      return res.status(400).json({ message: "Payment must be verified before this booking can be moved to pending." });
    }

    const previousStatus = booking.status;
    booking.status = status;
    await booking.save();

    const populatedBooking = await populateBooking(Booking.findById(booking._id));
    let emailResult = null;
    if (status === "confirmed" && previousStatus !== "confirmed") {
      emailResult = await sendBookingEmailOnce(booking._id, "confirmed");
    } else if (status === "cancelled" && previousStatus !== "cancelled") {
      emailResult = await sendBookingEmailOnce(booking._id, "cancelled");
    } else if (status === "confirmed" && booking.confirmationEmailStatus === "failed") {
      emailResult = await sendBookingEmailOnce(booking._id, "confirmed");
    } else if (status === "cancelled" && booking.cancellationEmailStatus === "failed") {
      emailResult = await sendBookingEmailOnce(booking._id, "cancelled");
    }

    return res.json({
      message: "Booking status updated.",
      booking: populatedBooking,
      emailSent: emailResult?.sent ?? null,
      emailWarning: emailResult?.sent === false ? "Status updated, but the email could not be sent. Check SMTP settings and retry the same status." : null,
    });
  } catch (error) {
    console.error("Update booking status error:", error);
    return res.status(500).json({ message: "Unable to update booking status." });
  }
};

const cancelMyBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    if (booking.status === "cancelled") return res.status(400).json({ message: "Booking is already cancelled." });

    booking.status = "cancelled";
    await booking.save();
    const emailResult = await sendBookingEmailOnce(booking._id, "cancelled");
    return res.json({
      message: "Booking cancelled successfully.",
      emailSent: emailResult.sent,
      emailWarning: emailResult.sent ? null : "Booking cancelled, but the email could not be sent. Please contact the hotel if needed.",
    });
  } catch (error) {
    console.error("Cancel booking error:", error);
    return res.status(500).json({ message: "Unable to cancel booking." });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  getAllBookings,
  updateBookingStatus,
  cancelMyBooking,
};
