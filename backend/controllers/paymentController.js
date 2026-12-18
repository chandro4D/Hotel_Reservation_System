const Booking = require("../models/Booking");
const { sendBookingEmailOnce } = require("../utils/bookingEmail");

const getApiBase = () => {
  if (process.env.SHURJOPAY_API_BASE_URL) {
    return process.env.SHURJOPAY_API_BASE_URL.replace(/\/$/, "");
  }
  return String(process.env.SHURJOPAY_IS_SANDBOX).toLowerCase() === "true"
    ? "https://sandbox.shurjopayment.com/api"
    : "https://engine.shurjopayment.com/api";
};

const getBackendUrl = () => {
  const value = process.env.BACKEND_URL;
  if (!value) throw new Error("BACKEND_URL is not configured.");
  return value.replace(/\/$/, "");
};

const getFrontendUrl = () =>
  (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "");

const readResponse = async (response) => {
  const raw = await response.text();
  let data;
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = { message: raw || "Non-JSON response from shurjoPay." };
  }
  if (!response.ok) {
    const detail = data.message || data.error || `HTTP ${response.status}`;
    throw new Error(`shurjoPay request failed (${response.status}): ${detail}`);
  }
  return data;
};

const createShurjoPayToken = async () => {
  const username = process.env.SHURJOPAY_USERNAME;
  const password = process.env.SHURJOPAY_PASSWORD;
  if (!username || !password) {
    throw new Error("Set SHURJOPAY_USERNAME and SHURJOPAY_PASSWORD in backend/.env.");
  }

  const response = await fetch(`${getApiBase()}/get_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await readResponse(response);
  if (!data.token || !data.store_id) {
    throw new Error(`shurjoPay authentication did not return a token and store_id: ${data.message || "Unknown response"}`);
  }
  return {
    token: data.token,
    storeId: data.store_id,
    tokenType: data.token_type || "Bearer",
  };
};

const initiatePayment = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.bookingId, user: req.user._id })
      .populate("user", "name email")
      .populate("room", "roomType roomNumber");

    if (!booking) return res.status(404).json({ message: "Booking not found." });
    if (booking.paymentStatus === "paid") {
      return res.status(409).json({ message: "This booking has already been paid." });
    }
    if (booking.paymentStatus === "review_required") {
      return res.status(409).json({ message: "This payment is awaiting verification. Contact the hotel before starting another payment." });
    }
    if (booking.status !== "awaiting_payment") {
      return res.status(409).json({ message: "This booking is not awaiting payment." });
    }
    if (booking.paymentHoldExpiresAt && booking.paymentHoldExpiresAt <= new Date()) {
      booking.paymentStatus = "failed";
      await booking.save();
      return res.status(409).json({ message: "The room hold has expired. Please start a new booking." });
    }
    if (!booking.customerPhone || !booking.customerAddress || !booking.customerCity || !booking.user?.email) {
      return res.status(400).json({ message: "Guest phone, address, city and email are required for shurjoPay." });
    }

    const { token, storeId, tokenType } = await createShurjoPayToken();
    const merchantOrderId = `HTL${booking._id.toString().slice(-8)}${Date.now().toString().slice(-6)}`;
    booking.merchantOrderId = merchantOrderId;
    booking.paymentProvider = "shurjopay";
    await booking.save();

    const form = new FormData();
    const fields = {
      prefix: process.env.SHURJOPAY_PREFIX || "NOK",
      token,
      return_url: `${getBackendUrl()}/api/payments/return`,
      cancel_url: `${getBackendUrl()}/api/payments/cancel`,
      store_id: String(storeId),
      amount: Number(booking.totalPrice).toFixed(2),
      order_id: merchantOrderId,
      currency: "BDT",
      customer_name: booking.user.name,
      customer_address: booking.customerAddress,
      customer_email: booking.user.email,
      customer_phone: booking.customerPhone,
      customer_city: booking.customerCity,
      customer_post_code: booking.customerPostCode || "0000",
      customer_country: "BD",
      client_ip: String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1").split(",")[0].trim(),
      value1: String(booking._id),
      value2: merchantOrderId,
      value3: "Hotel room reservation",
      value4: String(booking.room?.roomNumber || ""),
    };
    Object.entries(fields).forEach(([key, value]) => form.append(key, String(value)));

    const paymentResponse = await fetch(`${getApiBase()}/secret-pay`, {
      method: "POST",
      headers: { Authorization: `${tokenType} ${token}`, Accept: "application/json" },
      body: form,
    });
    const paymentData = await readResponse(paymentResponse);

    if (!paymentData.checkout_url || !paymentData.sp_order_id) {
      throw new Error(paymentData.message || "shurjoPay did not return a checkout URL and payment order ID.");
    }

    booking.shurjopayOrderId = String(paymentData.sp_order_id);
    await booking.save();

    return res.json({
      message: "Payment session created.",
      checkoutUrl: paymentData.checkout_url,
      orderId: paymentData.sp_order_id,
    });
  } catch (error) {
    console.error("shurjoPay initiation error:", error.message);
    return res.status(502).json({ message: error.message || "Unable to start shurjoPay checkout." });
  }
};

const getCallbackOrderId = (req) =>
  req.query?.order_id || req.body?.order_id || req.query?.sp_order_id || req.body?.sp_order_id || null;

const verifyShurjoPayOrder = async (providerOrderId) => {
  const { token, tokenType } = await createShurjoPayToken();
  const response = await fetch(`${getApiBase()}/verification`, {
    method: "POST",
    headers: {
      Authorization: `${tokenType} ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ order_id: providerOrderId }),
  });
  const data = await readResponse(response);
  const transaction = Array.isArray(data) ? data[0] : data;
  if (!transaction) throw new Error("shurjoPay verification returned an empty response.");
  return transaction;
};

const processVerifiedTransaction = async (providerOrderId) => {
  const transaction = await verifyShurjoPayOrder(providerOrderId);
  const merchantOrderId = transaction.customer_order_id || transaction.value2;
  const booking = await Booking.findOne({
    $or: [
      { shurjopayOrderId: providerOrderId },
      ...(merchantOrderId ? [{ merchantOrderId }] : []),
      ...(transaction.value1 ? [{ _id: transaction.value1 }] : []),
    ],
  });

  if (!booking) throw new Error("No hotel booking matched the verified shurjoPay order.");
  if (booking.shurjopayOrderId && booking.shurjopayOrderId !== providerOrderId) {
    throw new Error("The shurjoPay order ID does not match this booking.");
  }
  if (merchantOrderId && booking.merchantOrderId && merchantOrderId !== booking.merchantOrderId) {
    throw new Error("The merchant order ID does not match this booking.");
  }

  const spCode = String(transaction.sp_code || "");
  if (spCode !== "1000") {
    booking.paymentStatus = spCode === "1002" ? "cancelled" : "failed";
    await booking.save();
    return { success: false, bookingId: String(booking._id), spCode, transaction };
  }

  const paidAmount = Number(transaction.amount ?? transaction.payable_amount ?? transaction.received_amount);
  const expectedAmount = Number(booking.totalPrice);
  const currency = String(transaction.currency || "").toUpperCase();
  if (!Number.isFinite(paidAmount) || Math.abs(paidAmount - expectedAmount) > 0.01 || currency !== "BDT") {
    booking.paymentStatus = "review_required";
    await booking.save();
    throw new Error("Verified payment amount or currency did not match the booking. Manual review is required.");
  }

  if (booking.paymentStatus === "paid") {
    return { success: true, bookingId: String(booking._id), transaction };
  }

  // Protect against a room being rebooked if this guest paid after their hold expired.
  const conflictingBooking = await Booking.findOne({
    _id: { $ne: booking._id },
    room: booking.room,
    checkIn: { $lt: booking.checkOut },
    checkOut: { $gt: booking.checkIn },
    $or: [
      { status: { $in: ["pending", "confirmed"] } },
      { status: "awaiting_payment", paymentHoldExpiresAt: { $gt: new Date() } },
    ],
  });

  if (conflictingBooking) {
    booking.paymentStatus = "review_required";
    booking.shurjopayTransactionId = String(transaction.bank_trx_id || transaction.invoice_no || providerOrderId);
    booking.paymentVerifiedAt = new Date();
    await booking.save();
    throw new Error("Payment was received, but the room dates now conflict with another reservation. The booking needs manual review; do not pay again.");
  }

  booking.paymentStatus = "paid";
  booking.status = "pending";
  booking.shurjopayOrderId = providerOrderId;
  booking.shurjopayTransactionId = String(transaction.bank_trx_id || transaction.invoice_no || providerOrderId);
  booking.paymentMethod = transaction.method || "shurjoPay";
  booking.paymentVerifiedAt = new Date();
  await booking.save();
  await sendBookingEmailOnce(booking._id, "payment");

  return { success: true, bookingId: String(booking._id), transaction };
};

const redirectToResult = (res, bookingId, status) => {
  const url = new URL(`${getFrontendUrl()}/payment-result`);
  if (bookingId) url.searchParams.set("bookingId", bookingId);
  url.searchParams.set("status", status);
  return res.redirect(303, url.toString());
};

const handleReturn = async (req, res) => {
  const orderId = getCallbackOrderId(req);
  if (!orderId) return redirectToResult(res, null, "verification-pending");
  try {
    const result = await processVerifiedTransaction(String(orderId));
    return redirectToResult(res, result.bookingId, result.success ? "success" : "failed");
  } catch (error) {
    console.error("shurjoPay return verification error:", error.message);
    await Booking.updateOne(
      { shurjopayOrderId: String(orderId), paymentStatus: { $ne: "paid" } },
      { $set: { paymentStatus: "review_required" } },
    );
    return redirectToResult(res, null, "verification-pending");
  }
};

const handleCancel = async (req, res) => {
  const orderId = getCallbackOrderId(req);
  if (!orderId) return redirectToResult(res, null, "cancelled");
  try {
    const result = await processVerifiedTransaction(String(orderId));
    return redirectToResult(res, result.bookingId, result.success ? "success" : "cancelled");
  } catch (error) {
    console.error("shurjoPay cancel verification error:", error.message);
    await Booking.updateOne(
      { shurjopayOrderId: String(orderId), paymentStatus: { $ne: "paid" } },
      { $set: { paymentStatus: "review_required" } },
    );
    return redirectToResult(res, null, "verification-pending");
  }
};

const handleIpn = async (req, res) => {
  const orderId = getCallbackOrderId(req);
  if (!orderId) return res.status(400).json({ message: "Missing shurjoPay order_id." });
  try {
    const result = await processVerifiedTransaction(String(orderId));
    return res.status(200).json({ received: true, success: result.success });
  } catch (error) {
    console.error("shurjoPay IPN verification error:", error.message);
    await Booking.updateOne(
      { shurjopayOrderId: String(orderId), paymentStatus: { $ne: "paid" } },
      { $set: { paymentStatus: "review_required" } },
    );
    return res.status(202).json({ received: true, verified: false, message: "Payment requires verification/review." });
  }
};

module.exports = {
  initiatePayment,
  handleReturn,
  handleCancel,
  handleIpn,
};
