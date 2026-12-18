const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    checkIn: {
      type: Date,
      required: true,
    },
    checkOut: {
      type: Date,
      required: true,
    },
    guests: {
      type: Number,
      required: true,
      min: 1,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    // Contact details required by the shurjoPay checkout API.
    customerPhone: { type: String, trim: true, default: "" },
    customerAddress: { type: String, trim: true, default: "" },
    customerCity: { type: String, trim: true, default: "" },
    customerPostCode: { type: String, trim: true, default: "" },

    // New bookings cannot be confirmed by the admin until payment is verified.
    // Existing records without payment integration receive "not_required" by default.
    status: {
      type: String,
      enum: ["awaiting_payment", "pending", "confirmed", "cancelled"],
      default: "pending",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "failed", "cancelled", "review_required", "not_required"],
      default: "not_required",
      index: true,
    },
    paymentProvider: {
      type: String,
      enum: ["shurjopay", null],
      default: null,
    },
    merchantOrderId: { type: String, default: null },
    shurjopayOrderId: { type: String, default: null },
    shurjopayTransactionId: { type: String, default: null },
    paymentMethod: { type: String, default: null },
    paymentVerifiedAt: { type: Date, default: null },
    paymentHoldExpiresAt: { type: Date, default: null },

    // Email delivery state makes notifications idempotent and retryable.
    paymentEmailStatus: {
      type: String,
      enum: ["not_sent", "sending", "sent", "failed", "not_required"],
      default: "not_sent",
    },
    paymentEmailSentAt: { type: Date, default: null },
    confirmationEmailStatus: {
      type: String,
      enum: ["not_sent", "sending", "sent", "failed", "not_required"],
      default: "not_sent",
    },
    confirmationEmailSentAt: { type: Date, default: null },
    cancellationEmailStatus: {
      type: String,
      enum: ["not_sent", "sending", "sent", "failed", "not_required"],
      default: "not_sent",
    },
    cancellationEmailSentAt: { type: Date, default: null },
  },
  {
    timestamps: true,
  },
);

bookingSchema.index({
  room: 1,
  checkIn: 1,
  checkOut: 1,
  status: 1,
});
bookingSchema.index({ merchantOrderId: 1 }, { unique: true, partialFilterExpression: { merchantOrderId: { $type: "string" } } });
bookingSchema.index({ shurjopayOrderId: 1 }, { unique: true, partialFilterExpression: { shurjopayOrderId: { $type: "string" } } });

module.exports = mongoose.model("Booking", bookingSchema);
