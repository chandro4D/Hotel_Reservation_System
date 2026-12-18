import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const CURRENCY = "৳";

const STATUS_STYLES = {
  awaiting_payment: "bg-blue-100 text-blue-800",
  confirmed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  pending: "bg-amber-100 text-amber-800",
};

const PAYMENT_STYLES = {
  paid: "bg-green-100 text-green-800",
  unpaid: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-700",
  review_required: "bg-purple-100 text-purple-800",
  not_required: "bg-gray-100 text-gray-700",
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = async () => {
    setError("");
    try {
      const response = await api.get("/bookings/my");
      setBookings(response.data);
    } catch (loadError) {
      console.error(loadError);
      setError("We couldn't load your bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const run = async () => {
      await loadBookings();
    };
    run();
  }, []);

  const cancelBooking = async (id) => {
    setCancellingId(id);
    try {
      await api.delete(`/bookings/${id}`);
      await loadBookings();
    } catch (cancelError) {
      setError(cancelError.response?.data?.message || "We couldn't cancel the booking. Please try again.");
    } finally {
      setCancellingId(null);
      setConfirmingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 pb-16 pt-32">
      <div className="mx-auto max-w-4xl">
        <header className="mb-10">
          <h1 className="font-serif text-4xl text-[#0e2a4a] sm:text-5xl">My Bookings</h1>
          <p className="mt-3 text-gray-600">View your reservations, payment status and stay details.</p>
        </header>

        {error && <div role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        {loading ? (
          <p className="py-16 text-center text-gray-600" role="status">Loading your bookings...</p>
        ) : bookings.length === 0 ? (
          !error && <div className="rounded-lg bg-white px-6 py-14 text-center shadow-md"><p className="text-gray-600">You have no bookings yet.</p><Link to="/rooms" className="mt-6 inline-flex rounded-md bg-[#c9a45c] px-8 py-3 font-serif tracking-wide text-[#0e2a4a] hover:bg-[#b48f4a]">Browse Rooms</Link></div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => {
              const badge = STATUS_STYLES[booking.status] || "bg-gray-100 text-gray-700";
              const paymentBadge = PAYMENT_STYLES[booking.paymentStatus] || "bg-gray-100 text-gray-700";
              const confirming = confirmingId === booking._id;
              const busy = cancellingId === booking._id;
              const holdExpired = booking.paymentHoldExpiresAt && new Date(booking.paymentHoldExpiresAt) <= new Date();
              const canPay = booking.status === "awaiting_payment" && ["unpaid", "failed", "cancelled"].includes(booking.paymentStatus) && !holdExpired;

              return (
                <article key={booking._id} className="rounded-lg bg-white p-5 shadow-md sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="font-serif text-2xl text-[#0e2a4a]">{booking.room?.roomType ?? "Room unavailable"}</h2>
                    <div className="flex flex-wrap gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${badge}`}>{booking.status.replaceAll("_", " ")}</span>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${paymentBadge}`}>Payment: {booking.paymentStatus?.replaceAll("_", " ")}</span>
                    </div>
                  </div>

                  <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5 text-sm sm:grid-cols-4">
                    <div><dt className="text-gray-500">Room</dt><dd className="mt-1 font-medium text-[#0e2a4a]">{booking.room?.roomNumber ?? "N/A"}</dd></div>
                    <div><dt className="text-gray-500">Check In</dt><dd className="mt-1 font-medium text-[#0e2a4a]">{formatDate(booking.checkIn)}</dd></div>
                    <div><dt className="text-gray-500">Check Out</dt><dd className="mt-1 font-medium text-[#0e2a4a]">{formatDate(booking.checkOut)}</dd></div>
                    <div><dt className="text-gray-500">Guests</dt><dd className="mt-1 font-medium text-[#0e2a4a]">{booking.guests}</dd></div>
                  </dl>

                  <div className="mt-6 flex flex-col gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-gray-500">Total <span className="ml-2 font-serif text-2xl text-[#0e2a4a]">{CURRENCY}{Number(booking.totalPrice).toLocaleString("en-BD", { minimumFractionDigits: 2 })}</span></p>
                    <div className="flex flex-wrap gap-3">
                      {canPay && <Link to={`/payment/${booking._id}`} className="rounded-md bg-[#c9a45c] px-5 py-2.5 font-serif tracking-wide text-[#0e2a4a] hover:bg-[#b48f4a]">Pay Now</Link>}
                      {booking.status === "awaiting_payment" && holdExpired && <span className="self-center text-xs text-red-600">Payment hold expired. Please book again.</span>}
                      {booking.status !== "cancelled" && (
                        confirming ? (
                          <div className="flex flex-wrap gap-3">
                            <button type="button" onClick={() => cancelBooking(booking._id)} disabled={busy} className="rounded-md bg-red-600 px-5 py-2.5 text-white hover:bg-red-700 disabled:opacity-60">{busy ? "Cancelling..." : "Yes, cancel booking"}</button>
                            <button type="button" onClick={() => setConfirmingId(null)} disabled={busy} className="rounded-md border border-gray-300 px-5 py-2.5 text-gray-700">Keep booking</button>
                          </div>
                        ) : (
                          <button type="button" onClick={() => setConfirmingId(booking._id)} className="rounded-md border border-red-300 px-5 py-2.5 text-red-700 hover:bg-red-50">Cancel</button>
                        )
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export default MyBookings;
