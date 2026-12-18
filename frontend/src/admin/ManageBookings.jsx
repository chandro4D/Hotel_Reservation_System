import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../services/api";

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

const formatDate = (value) => new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadBookings = async () => {
    setError("");
    try {
      const response = await api.get("/bookings");
      setBookings(response.data);
    } catch (loadError) {
      console.error(loadError);
      setError("We couldn't load the bookings. Please try again.");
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

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      const response = await api.patch(`/bookings/${id}/status`, { status });
      await Swal.fire({
        icon: response.data.emailWarning ? "warning" : "success",
        title: `Booking ${status}`,
        text: response.data.emailWarning || `The booking has been ${status}.`,
        confirmButtonColor: "#c9a45c",
      });
      await loadBookings();
    } catch (updateError) {
      console.error(updateError);
      const message = updateError.response?.data?.message || "We couldn't update the booking. Please try again.";
      setError(message);
      Swal.fire({ icon: "error", title: "Update failed", text: message, confirmButtonColor: "#c9a45c" });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 pb-16 pt-32">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <h1 className="font-serif text-4xl text-[#0e2a4a] sm:text-5xl">Manage Bookings</h1>
          <p className="mt-3 text-gray-600">Review guest reservations, payment status and update their status.</p>
        </header>
        {error && <div role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? <p className="py-16 text-center text-gray-600" role="status">Loading bookings...</p> : bookings.length === 0 ? (!error && <p className="py-16 text-center text-gray-600">No bookings yet.</p>) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {bookings.map((booking) => {
              const name = booking.user?.name ?? "Deleted user";
              const busy = updatingId === booking._id;
              const statusBadge = STATUS_STYLES[booking.status] || "bg-gray-100 text-gray-700";
              const paymentBadge = PAYMENT_STYLES[booking.paymentStatus] || "bg-gray-100 text-gray-700";
              const canConfirm = ["paid", "not_required"].includes(booking.paymentStatus);
              const canCancel = booking.status !== "cancelled" || booking.cancellationEmailStatus === "failed";
              const canRetryConfirmation = booking.status === "confirmed" && booking.confirmationEmailStatus === "failed";
              const canRetryCancellation = booking.status === "cancelled" && booking.cancellationEmailStatus === "failed";
              return (
                <article key={booking._id} className="flex flex-col rounded-lg bg-white p-5 shadow-md sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="break-words font-serif text-xl text-[#0e2a4a]">{name}</h2>
                      <p className="break-words text-sm text-gray-500">{booking.user?.email}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusBadge}`}>{booking.status.replaceAll("_", " ")}</span>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${paymentBadge}`}>{booking.paymentStatus || "not_required"}</span>
                    </div>
                  </div>
                  <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5 text-sm sm:grid-cols-3">
                    <div><dt className="text-gray-500">Room</dt><dd className="mt-1 font-medium text-[#0e2a4a]">{booking.room?.roomNumber ?? "N/A"}</dd></div>
                    <div><dt className="text-gray-500">Check In</dt><dd className="mt-1 font-medium text-[#0e2a4a]">{formatDate(booking.checkIn)}</dd></div>
                    <div><dt className="text-gray-500">Check Out</dt><dd className="mt-1 font-medium text-[#0e2a4a]">{formatDate(booking.checkOut)}</dd></div>
                    <div><dt className="text-gray-500">Guests</dt><dd className="mt-1 font-medium text-[#0e2a4a]">{booking.guests}</dd></div>
                    <div><dt className="text-gray-500">Total</dt><dd className="mt-1 font-medium text-[#0e2a4a]">৳{Number(booking.totalPrice).toLocaleString("en-BD", { minimumFractionDigits: 2 })}</dd></div>
                    <div><dt className="text-gray-500">Payment</dt><dd className="mt-1 font-medium capitalize text-[#0e2a4a]">{booking.paymentStatus || "Not required"}</dd></div>
                  </dl>
                  {!canConfirm && booking.status !== "cancelled" && <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">Payment must be verified before this booking can be confirmed.</p>}
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={() => updateStatus(booking._id, "confirmed")} disabled={busy || (!canRetryConfirmation && (booking.status === "confirmed" || !canConfirm || booking.status === "cancelled"))} aria-label={`Confirm booking for ${name}`} className="flex-1 rounded-md bg-[#c9a45c] px-4 py-2.5 font-serif tracking-wide text-[#0e2a4a] transition hover:bg-[#b48f4a] disabled:cursor-not-allowed disabled:opacity-50">{canRetryConfirmation ? "Retry confirmation email" : "Confirm"}</button>
                    <button type="button" onClick={() => updateStatus(booking._id, "cancelled")} disabled={busy || !canCancel} aria-label={`Cancel booking for ${name}`} className="flex-1 rounded-md border border-red-300 bg-white px-4 py-2.5 font-serif tracking-wide text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50">{canRetryCancellation ? "Retry cancellation email" : "Cancel"}</button>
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

export default ManageBookings;
