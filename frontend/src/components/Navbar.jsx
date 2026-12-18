import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Home,
  BedDouble,
  CalendarCheck,
  LayoutDashboard,
  User,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Info,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const avatarRef = useRef(null);

  // Switch to a solid background once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after every navigation
  useEffect(() => {
    setMenuOpen(false);
    setAvatarOpen(false);
  }, [pathname]);

  // Close the avatar dropdown on outside click / Escape
  useEffect(() => {
    const onClick = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target)) {
        setAvatarOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setAvatarOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const links = [
    { to: "/", label: "Home", end: true, icon: Home },
    { to: "/rooms", label: "Rooms", icon: BedDouble },
    { to: "/about", label: "About", icon: Info },
    ...(user
      ? [{ to: "/my-bookings", label: "My Bookings", icon: CalendarCheck }]
      : []),
  ];

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join("");
  };

  const navLinkClass = ({ isActive }) =>
    [
      "flex items-center gap-2 py-2 text-lg transition-all duration-500 hover:text-[#c9a45c]",
      scrolled ? "lg:py-5" : "lg:py-10",
      isActive ? "text-[#c9a45c]" : "text-white",
    ].join(" ");

  const dropdownLinkClass = ({ isActive }) =>
    [
      "flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors duration-200",
      isActive
        ? "bg-[#c9a45c]/10 text-[#c9a45c]"
        : "text-slate-700 hover:bg-slate-50",
    ].join(" ");

  const profileClass = ({ isActive }) =>
    [
      "block py-2 text-lg transition-colors duration-300 hover:text-[#c9a45c] lg:py-0",
      isActive ? "text-[#c9a45c]" : "text-white",
    ].join(" ");

  const primaryBtn =
    "inline-flex items-center justify-center bg-[#c9a45c] px-6 py-3 font-serif tracking-wide text-white transition-colors duration-300 hover:bg-[#b48f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        menuOpen || scrolled ? "bg-[#0e2a4a] shadow-lg" : "bg-[#0e2a4a]/50"
      }`}
    >
      <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between px-4 lg:px-12">
        {/* Brand */}
        <Link
          to="/"
          className="py-4 font-serif text-3xl font-bold text-[#c9a45c]"
        >
          DreamHotel
        </Link>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          aria-controls="navbar-collapse"
          className="rounded border border-white/40 p-2 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] lg:hidden"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Collapsible area */}
        <div
          id="navbar-collapse"
          className={`${
            menuOpen ? "block" : "hidden"
          } w-full pb-4 lg:flex lg:w-auto lg:flex-1 lg:items-center lg:pb-0`}
        >
          {/* Main links */}
          <div className="mt-2 flex flex-col border-t border-white/20 pt-2 lg:mx-auto lg:mt-0 lg:flex-row lg:gap-8 lg:border-0 lg:pt-0">
            {links.map(({ to, label, end, icon: Icon }) => (
              <NavLink key={to} to={to} end={end} className={navLinkClass}>
                <Icon className="h-4.5 w-4.5 opacity-80" />
                {label}
              </NavLink>
            ))}
          </div>

          {/* Auth actions */}
          <div className="mt-4 flex flex-col gap-3 lg:mt-0 lg:flex-row lg:items-center lg:gap-5">
            {user ? (
              <div className="relative lg:ml-2" ref={avatarRef}>
                {/* Avatar trigger */}
                <button
                  type="button"
                  onClick={() => setAvatarOpen((open) => !open)}
                  aria-haspopup="true"
                  aria-expanded={avatarOpen}
                  className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-white transition-colors duration-200 hover:bg-white/10 lg:py-2"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c9a45c] text-sm font-bold text-white ring-2 ring-[#c9a45c]/30">
                    {getInitials(user?.name)}
                  </span>
                  <span className="hidden text-sm font-medium sm:inline">
                    {user?.name?.split(" ")[0]}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 opacity-70 transition-transform duration-200 ${
                      avatarOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Dropdown */}
                {avatarOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-xl bg-white py-2 shadow-xl ring-1 ring-black/5">
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {user?.name}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {user?.email}
                      </p>
                    </div>
                    

                    <NavLink to="/profile" className={dropdownLinkClass}>
                      <User className="h-4 w-4" />
                      Profile
                    </NavLink>

                    {user?.role === "admin" && (
                      <NavLink to="/admin" className={dropdownLinkClass}>
                        <LayoutDashboard className="h-4 w-4" />
                        Admin Dashboard
                      </NavLink>
                    )}

                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-sm text-red-600 transition-colors duration-200 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <NavLink to="/login" className={profileClass}>
                  Login
                </NavLink>
                <Link to="/register" className={primaryBtn}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
