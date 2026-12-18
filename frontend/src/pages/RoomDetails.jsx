import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaCheck, FaDoorOpen, FaUserGroup } from "react-icons/fa6";
import Swal from "sweetalert2";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const CURRENCY = "৳";
const FALLBACK_IMAGE = "/img/room-1.jpg";

const fieldClass =
  "w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-gray-800 transition focus:border-[#c9a45c] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]/40";
const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

// Today's date as YYYY-MM-DD in the visitor's local time
const getToday = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

const RoomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [room, setRoom] = useState(null);

  const [checkIn, setCheckIn] = useState("");

  const [checkOut, setCheckOut] = useState("");

  const [guests, setGuests] = useState(1);
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerCity, setCustomerCity] = useState("");
  const [customerPostCode, setCustomerPostCode] = useState("");

  const [message, setMessage] = useState("");

  const [messageType, setMessageType] = useState("error");

  const [loadError, setLoadError] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadRoom = async () => {
      try {
        const response = await api.get(`/rooms/${id}`);

        setRoom(response.data);
      } catch (error) {
        console.error(error);
        setLoadError(true);
      }
    };

    loadRoom();
  }, [id]);

  const handleBooking = async (e) => {
    e.preventDefault();

    if (!user) {
      navigate("/login");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const response = await api.post("/bookings", {
        roomId: id,
        checkIn,
        checkOut,
        guests: Number(guests),
        customerPhone,
        customerAddress,
        customerCity,
        customerPostCode,
      });

      await Swal.fire({
        icon: "success",
        title: "Reservation details saved",
        text: "Continue to the payment page to complete your reservation.",
        timer: 1600,
        showConfirmButton: false,
      });

      navigate(`/payment/${response.data.booking._id}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Booking failed";

      setMessageType("error");
      setMessage(errorMessage);

      Swal.fire({
        icon: "error",
        title: "Booking failed",
        text: errorMessage,
        confirmButtonColor: "#c9a45c",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!room) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 pt-32">
        {loadError ? (
          <div className="text-center">
            <p role="alert" className="text-gray-700">
              We couldn&apos;t load this room.
            </p>
            <Link
              to="/rooms"
              className="mt-4 inline-block font-medium text-[#0e2a4a] underline underline-offset-4 hover:text-[#b48f4a]"
            >
              Back to rooms
            </Link>
          </div>
        ) : (
          <p role="status" className="text-gray-600">
            Loading...
          </p>
        )}
      </main>
    );
  }

  const today = getToday();
  const nights =
    checkIn && checkOut
      ? Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000)
      : 0;
  const amenities = Array.isArray(room.amenities) ? room.amenities : [];

  return (
    <main className="min-h-screen bg-slate-100 px-4 pb-16 pt-32">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/rooms"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#0e2a4a] transition-colors hover:text-[#b48f4a]"
        >
          <FaArrowLeft aria-hidden="true" />
          Back to rooms
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Room information */}
          <div className="lg:col-span-2">
            <div className="relative overflow-hidden rounded-lg bg-gray-200 shadow-md">
              <img
                src={room.image || FALLBACK_IMAGE}
                alt={room.roomType}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                className="aspect-[16/10] w-full object-cover"
              />
              <span className="absolute left-0 top-0 bg-[#0e2a4a]/70 px-4 py-1.5 text-sm text-white">
                {room.roomType}
              </span>
            </div>

            <div className="mt-6 rounded-lg bg-white p-6 shadow-md sm:p-8">
              <h1 className="font-serif text-3xl text-[#0e2a4a] sm:text-4xl">
                {room.roomType}
              </h1>

              <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-gray-100 py-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-[#c9a45c] text-[#0e2a4a]">
                    <FaDoorOpen aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-sm text-gray-500">Room Number</dt>
                    <dd className="font-medium text-[#0e2a4a]">
                      {room.roomNumber}
                    </dd>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-[#c9a45c] text-[#0e2a4a]">
                    <FaUserGroup aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-sm text-gray-500">Capacity</dt>
                    <dd className="font-medium text-[#0e2a4a]">
                      {room.capacity} {room.capacity > 1 ? "guests" : "guest"}
                    </dd>
                  </div>
                </div>
              </dl>

              <p className="mt-5 leading-relaxed text-gray-600">
                {room.description}
              </p>

              {amenities.length > 0 && (
                <>
                  <h2 className="mb-3 mt-8 font-serif text-xl text-[#0e2a4a]">
                    Amenities
                  </h2>
                  <ul className="flex flex-wrap gap-2">
                    {amenities.map((amenity) => (
                      <li
                        key={amenity}
                        className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-sm text-gray-700"
                      >
                        <FaCheck
                          className="text-xs text-[#c9a45c]"
                          aria-hidden="true"
                        />
                        {amenity}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          {/* Booking form */}
          <aside>
            <div className="rounded-lg bg-white p-6 shadow-md sm:p-8 lg:sticky lg:top-28">
              <p className="text-gray-500">Price</p>
              <p className="font-serif text-3xl text-[#0e2a4a]">
                {CURRENCY}
                {room.price}
                <span className="ml-1 font-sans text-base text-gray-500">
                  / night
                </span>
              </p>

              <form onSubmit={handleBooking} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="checkIn" className={labelClass}>
                    Check In
                  </label>
                  <input
                    id="checkIn"
                    type="date"
                    min={today}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    required
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="checkOut" className={labelClass}>
                    Check Out
                  </label>
                  <input
                    id="checkOut"
                    type="date"
                    min={checkIn || today}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    required
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="guests" className={labelClass}>
                    Guests
                  </label>
                  <input
                    id="guests"
                    type="number"
                    min="1"
                    max={room.capacity}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    required
                    className={fieldClass}
                  />
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <h2 className="font-serif text-lg text-[#0e2a4a]">Guest contact details</h2>
                  <p className="mt-1 text-xs text-gray-500">These details are required by the payment provider.</p>
                </div>

                <div>
                  <label htmlFor="customerPhone" className={labelClass}>Phone number</label>
                  <input
                    id="customerPhone"
                    type="tel"
                    autoComplete="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    required
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="customerAddress" className={labelClass}>Address</label>
                  <input
                    id="customerAddress"
                    type="text"
                    autoComplete="street-address"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="House, road, area"
                    required
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="customerCity" className={labelClass}>City</label>
                  <input
                    id="customerCity"
                    type="text"
                    autoComplete="address-level2"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    placeholder="Dhaka"
                    required
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="customerPostCode" className={labelClass}>Post code (optional)</label>
                  <input
                    id="customerPostCode"
                    type="text"
                    autoComplete="postal-code"
                    value={customerPostCode}
                    onChange={(e) => setCustomerPostCode(e.target.value)}
                    placeholder="1207"
                    className={fieldClass}
                  />
                </div>

                {nights > 0 && (
                  <div className="flex items-center justify-between rounded-md bg-slate-100 px-4 py-3 text-sm">
                    <span className="text-gray-600">
                      {nights} {nights > 1 ? "nights" : "night"}
                    </span>
                    <span className="font-medium text-[#0e2a4a]">
                      Estimated total: {CURRENCY}
                      {nights * room.price}
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-md bg-[#c9a45c] py-3 font-serif text-lg tracking-wide text-[#0e2a4a] transition-colors duration-300 hover:bg-[#b48f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e2a4a] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Saving..." : "Continue to Payment"}
                </button>

                {!user && (
                  <p className="text-center text-sm text-gray-500">
                    You&apos;ll be asked to log in to complete your booking.
                  </p>
                )}
              </form>

              {message && (
                <div
                  role={messageType === "error" ? "alert" : "status"}
                  className={`mt-4 rounded-md border px-4 py-3 text-sm ${
                    messageType === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-green-200 bg-green-50 text-green-800"
                  }`}
                >
                  {message}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default RoomDetails;
