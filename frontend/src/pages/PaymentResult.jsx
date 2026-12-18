import { Link, useSearchParams } from "react-router-dom";
import {
  FaCircleCheck,
  FaClock,
  FaTriangleExclamation,
  FaCircleXmark
} from "react-icons/fa6";

const RESULT_CONTENT = {
  success: {
    title: "Payment verified",
    message: "Your payment was verified by shurjoPay. Your reservation is now awaiting hotel confirmation. A payment confirmation email will be sent to your registered email address.",
    icon: FaCircleCheck,
    color: "text-green-600",
  },
  failed: {
    title: "Payment not completed",
    message: "The payment was not successful. You can review your booking and try again while the reservation hold is active.",
    icon: FaCircleXmark,
    color: "text-red-600",
  },
  cancelled: {
    title: "Checkout cancelled",
    message: "You cancelled the checkout. No successful payment has been recorded. Return to your bookings to review the reservation.",
    icon: FaCircleXmark,
    color: "text-amber-600",
  },
  "verification-pending": {
    title: "Payment verification pending",
    message: "The payment provider returned you to the hotel, but verification could not be completed yet. Do not pay again until the booking status is checked. Contact the hotel administrator if it remains pending.",
    icon: FaClock,
    color: "text-amber-600",
  },
};

const PaymentResult = () => {
  const [params] = useSearchParams();
  const status = params.get("status") || "verification-pending";
  const result = RESULT_CONTENT[status] || RESULT_CONTENT["verification-pending"];
  const Icon = result.icon || FaTriangleExclamation;
  const bookingId = params.get("bookingId");

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-slate-100 px-4 py-24">
      <section className="w-full max-w-xl rounded-xl bg-white p-8 text-center shadow-lg">
        <Icon className={`mx-auto h-14 w-14 ${result.color}`} />
        <h1 className="mt-5 font-serif text-3xl text-[#0e2a4a]">{result.title}</h1>
        <p className="mt-4 leading-relaxed text-gray-600">{result.message}</p>
        {bookingId && <p className="mt-3 break-all text-xs text-gray-400">Booking reference: {bookingId}</p>}
        <Link to="/my-bookings" className="mt-7 inline-flex rounded-md bg-[#c9a45c] px-7 py-3 font-serif tracking-wide text-[#0e2a4a] transition hover:bg-[#b48f4a]">Go to My Bookings</Link>
      </section>
    </main>
  );
};

export default PaymentResult;
