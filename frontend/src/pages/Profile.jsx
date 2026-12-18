import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  ShieldCheck,
  CalendarCheck,
  LayoutDashboard,
  ArrowRight,
  BadgeCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { user } = useAuth();

  const initials =
    (user?.name || "")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "?";

  const isAdmin = user?.role === "admin";

  return (
    <main className="min-h-screen bg-slate-100 pb-20 pt-24">
      {/* Hero header */}
      <div className="relative overflow-hidden bg-[#0e2a4a]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #c9a45c 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#c9a45c]/10 blur-3xl" />

        <div className="relative mx-auto max-w-2xl px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a45c]/30 bg-[#c9a45c]/10 px-3 py-1 text-xs font-medium tracking-wide text-[#c9a45c]">
              <BadgeCheck className="h-3.5 w-3.5" />
              Member Account
            </span>
            <h1 className="mt-4 font-serif text-4xl text-white sm:text-5xl">
              My Profile
            </h1>
            <p className="mt-3 text-slate-300">
              Your account details and quick access to your stay.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto mt-5 max-w-2xl px-4">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8"
        >
          {/* Avatar + name */}
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <div
              aria-hidden="true"
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0e2a4a] to-[#173f6b] font-serif text-3xl text-[#c9a45c] shadow-md ring-4 ring-[#c9a45c]/15"
            >
              {initials}
            </div>

            <div className="text-center sm:text-left">
              <h2 className="font-serif text-2xl text-[#0e2a4a]">
                {user?.name}
              </h2>
              <span
                className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  isAdmin
                    ? "bg-[#c9a45c]/15 text-[#7a5f1f] ring-1 ring-[#c9a45c]/30"
                    : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {user?.role}
              </span>
            </div>
          </div>

          {/* Details */}
          <dl className="mt-8 divide-y divide-slate-100 border-t border-slate-100">
            <div className="flex items-center gap-3 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-50 text-[#0e2a4a]">
                <Mail className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-wide text-slate-400">
                  Email
                </dt>
                <dd className="truncate text-base font-medium text-[#0e2a4a]">
                  {user?.email}
                </dd>
              </div>
            </div>
          </dl>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <Link
              to="/my-bookings"
              className="group inline-flex items-center justify-center gap-2 rounded-md bg-[#c9a45c] px-6 py-3 font-serif tracking-wide text-[#0e2a4a] shadow-sm transition-all duration-300 hover:bg-[#b48f4a] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e2a4a] focus-visible:ring-offset-2"
            >
              <CalendarCheck className="h-4.5 w-4.5" />
              My Bookings
              <ArrowRight className="h-4 w-4 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="group inline-flex items-center justify-center gap-2 rounded-md border border-[#0e2a4a] px-6 py-3 font-serif tracking-wide text-[#0e2a4a] transition-all duration-300 hover:bg-[#0e2a4a] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e2a4a] focus-visible:ring-offset-2"
              >
                <LayoutDashboard className="h-4.5 w-4.5" />
                Admin Dashboard
                <ArrowRight className="h-4 w-4 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </Link>
            )}
          </div>
        </motion.section>
      </div>
    </main>
  );
};

export default Profile;
