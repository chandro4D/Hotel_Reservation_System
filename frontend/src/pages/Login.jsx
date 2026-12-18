import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEnvelope, FaEye, FaEyeSlash, FaLock } from "react-icons/fa6";
import Swal from "sweetalert2";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await login(email, password);

      await Swal.fire({
        icon: "success",
        title: "Login successful",
        text: `Welcome back${
          response.user?.name ? `, ${response.user.name}` : ""
        }!`,
        timer: 1500,
        showConfirmButton: false,
      });

      if (response.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (error) {
      const message = error.response?.data?.message || "Login failed";

      setError(message);

      Swal.fire({
        icon: "error",
        title: "Login failed",
        text: message,
        confirmButtonColor: "#c9a45c",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-md border border-gray-300 bg-white py-3 pl-11 pr-4 text-gray-800 placeholder-gray-400 transition focus:border-[#c9a45c] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]/40";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 pb-12 pt-28">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-xl lg:grid-cols-2">
        {/* Brand panel (desktop only) */}
        <aside className="hidden flex-col justify-between bg-[#0e2a4a] p-10 text-white lg:flex">
          <p className="font-serif text-3xl font-bold text-[#c9a45c]">
            Dream Hotel
          </p>

          <div>
            <h2 className="font-serif text-3xl leading-snug">
              Your room is waiting.
            </h2>
            <p className="mt-4 leading-relaxed text-gray-300">
              Login to view your bookings, manage your stay, and reserve your
              next room in a few clicks.
            </p>
          </div>

          <p className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} Dream Hotel
          </p>
        </aside>

        {/* Form panel */}
        <section className="p-6 sm:p-10">
          <h1 className="font-serif text-3xl text-[#0e2a4a]">Login</h1>
          <p className="mt-2 text-gray-600">
            Enter your email and password to continue.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <div className="relative">
                <FaEnvelope
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <div className="relative">
                <FaLock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((show) => !show)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 transition hover:text-[#0e2a4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c]"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-[#c9a45c] py-3 font-serif text-lg tracking-wide text-[#0e2a4a] transition-colors duration-300 hover:bg-[#b48f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e2a4a] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-[#0e2a4a] underline underline-offset-4 hover:text-[#b48f4a]"
            >
              Register
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
};

export default Login;
