import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaCreditCard, FaShieldHalved } from "react-icons/fa6";
import Swal from "sweetalert2";

import api from "../services/api";

const CURRENCY = "৳";

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const Payment = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBooking = async () => {
      try {
        const response = await api.get(`/bookings/${id}`);
        setBooking(response.data);
      } catch (loadError) {
        setError(loadError.response?.data?.message || "Unable to load booking details.");
      } finally {
        setLoading(false);
      }
    };
    loadBooking();
  }, [id]);

  const startPayment = async () => {
    setPaying(true);
    setError("");
    try {
      const response = await api.post(`/payments/${id}/initiate`);
      if (!response.data.checkoutUrl) {
        throw new Error("The payment provider did not return a checkout URL.");
      }
      window.location.assign(response.data.checkoutUrl);
    } catch (paymentError) {
      const message = paymentError.response?.data?.message || paymentError.message || "Unable to start payment.";
      setError(message);
      Swal.fire({
        icon: "error",
        title: "Payment could not be started",
        text: message,
        confirmButtonColor: "#c9a45c",
      });
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return <main className="min-h-screen bg-slate-100 px-4 pt-32 text-center">Loading booking details...</main>;
  }

  if (!booking) {
    return (
      <main className="min-h-screen bg-slate-100 px-4 pb-16 pt-32">
        <div className="mx-auto max-w-2xl rounded-lg bg-white p-8 text-center shadow">
          <h1 className="font-serif text-2xl text-[#0e2a4a]">Booking unavailable</h1>
          <p className="mt-3 text-gray-600">{error}</p>
          <Link to="/my-bookings" className="mt-5 inline-block text-[#0e2a4a] underline">Back to my bookings</Link>
        </div>
      </main>
    );
  }

  const nights = Math.max(1, Math.round((new Date(booking.checkOut) - new Date(booking.checkIn)) / 86400000));
  const alreadyPaid = booking.paymentStatus === "paid";
  const expired = booking.paymentHoldExpiresAt && new Date(booking.paymentHoldExpiresAt) <= new Date();

  return (
    <main className="min-h-screen bg-slate-100 px-4 pb-16 pt-32">
      <div className="mx-auto max-w-3xl">
        <Link to={`/rooms/${booking.room?._id || ""}`} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#0e2a4a] hover:text-[#b48f4a]">
          <FaArrowLeft /> Back
        </Link>
        <section className="overflow-hidden rounded-xl bg-white shadow-lg">
          <div className="bg-[#0e2a4a] px-6 py-7 text-white sm:px-8">
            <div className="flex items-center gap-3 text-[#c9a45c]"><FaCreditCard /> <span className="font-medium">Secure checkout</span></div>
            <h1 className="mt-3 font-serif text-3xl">Review your reservation</h1>
            <p className="mt-2 text-sm text-slate-300">Check your stay details before continuing to shurjoPay.</p>
          </div>
          <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-2">
            <div>
              <h2 className="font-serif text-xl text-[#0e2a4a]">Reservation details</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Room</dt><dd className="text-right font-medium">{booking.room?.roomType || "Room"} · {booking.room?.roomNumber || "N/A"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Check-in</dt><dd className="font-medium">{formatDate(booking.checkIn)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Check-out</dt><dd className="font-medium">{formatDate(booking.checkOut)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Nights</dt><dd className="font-medium">{nights}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Guests</dt><dd className="font-medium">{booking.guests}</dd></div>
              </dl>
            </div>
            <div>
              <h2 className="font-serif text-xl text-[#0e2a4a]">Guest information</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Name</dt><dd className="text-right font-medium">{booking.user?.name || "Guest"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Email</dt><dd className="break-all text-right font-medium">{booking.user?.email || ""}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Phone</dt><dd className="font-medium">{booking.customerPhone}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">City</dt><dd className="font-medium">{booking.customerCity}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Address</dt><dd className="max-w-[65%] text-right font-medium">{booking.customerAddress}</dd></div>
              </dl>
            </div>
          </div>
          <div className="border-t border-gray-100 bg-slate-50 px-6 py-6 sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <div><p className="text-sm text-gray-500">Total amount · BDT</p><p className="font-serif text-3xl text-[#0e2a4a]">{CURRENCY}{Number(booking.totalPrice).toLocaleString("en-BD", { minimumFractionDigits: 2 })}</p></div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium capitalize text-amber-800">{booking.paymentStatus}</span>
            </div>
            {error && <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {alreadyPaid ? (
              <div className="mt-5 rounded-md bg-green-50 p-4 text-sm text-green-800">Payment has already been verified. Your booking is awaiting hotel confirmation.</div>
            ) : booking.paymentStatus === "review_required" ? (
              <div className="mt-5 rounded-md bg-purple-50 p-4 text-sm text-purple-800">This payment needs manual verification. Do not start another payment. Please contact the hotel administrator with your booking reference.</div>
            ) : expired ? (
              <div className="mt-5 rounded-md bg-amber-50 p-4 text-sm text-amber-800">This reservation hold has expired. Please choose the room and dates again.</div>
            ) : booking.status !== "awaiting_payment" ? (
              <div className="mt-5 rounded-md bg-amber-50 p-4 text-sm text-amber-800">This reservation is not currently awaiting payment.</div>
            ) : (
              <button type="button" onClick={startPayment} disabled={paying || booking.paymentStatus === "review_required"} className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-[#c9a45c] px-5 py-3 font-serif text-lg tracking-wide text-[#0e2a4a] transition hover:bg-[#b48f4a] disabled:cursor-not-allowed disabled:opacity-60">
                <FaCreditCard /> {paying ? "Connecting to shurjoPay..." : `Pay ${CURRENCY}${Number(booking.totalPrice).toLocaleString("en-BD")}`}
              </button>
            )}
            <p className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-500"><FaShieldHalved /> You will be redirected to shurjoPay's hosted checkout.</p>
            <p className="mt-2 text-center text-xs text-gray-500"><Link to="/my-bookings" className="underline">View my bookings</Link></p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Payment;
