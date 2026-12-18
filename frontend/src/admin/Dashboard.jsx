import { Link } from "react-router-dom";
import { FaArrowRight, FaBed, FaCalendarCheck } from "react-icons/fa6";

const LINKS = [
  {
    to: "/admin/rooms",
    title: "Manage Rooms",
    text: "View and update the rooms available for booking.",
    Icon: FaBed,
  },
  {
    to: "/admin/bookings",
    title: "Manage Bookings",
    text: "Review and manage guest reservations.",
    Icon: FaCalendarCheck,
  },
];

const Dashboard = () => {
  return (
    <main className="min-h-screen bg-slate-100 px-4 pb-16 pt-48">
      <div className="mx-auto max-w-4xl">
        <header className="mb-10">
          <h1 className="font-serif text-4xl text-[#0e2a4a] sm:text-5xl">
            Admin Dashboard
          </h1>
          <p className="mt-3 text-gray-600">Choose an area to manage.</p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2">
          {LINKS.map(({ to, title, text, Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col rounded-lg bg-white p-6 shadow-md transition-shadow duration-300 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] focus-visible:ring-offset-2 sm:p-8"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded bg-[#c9a45c] text-2xl text-[#0e2a4a]">
                <Icon aria-hidden="true" />
              </span>

              <h2 className="mt-5 font-serif text-2xl text-[#0e2a4a]">
                {title}
              </h2>
              <p className="mt-2 leading-relaxed text-gray-600">{text}</p>

              <span className="mt-6 inline-flex items-center gap-2 font-medium text-[#0e2a4a]">
                Open
                <FaArrowRight
                  className="text-sm transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
