import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaAngleRight,
  FaEnvelope,
  FaFacebookF,
  FaLinkedinIn,
  FaLocationDot,
  FaPhone,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { useAuth } from "../context/AuthContext";

// Edit these to match your hotel
const HOTEL_NAME = "Dream Hotel";
const CONTACT = {
  address: "123 Street, Khulna, Bangladesh",
  phone: "+019 555 55555",
  email: "info@dreamhotel.com",
};

const SOCIALS = [
  { label: "X (Twitter)", href: "#", Icon: FaXTwitter },
  { label: "Facebook", href: "#", Icon: FaFacebookF },
  { label: "YouTube", href: "#", Icon: FaYoutube },
  { label: "LinkedIn", href: "#", Icon: FaLinkedinIn },
];

// Put these files in your project's public/img folder
const GALLERY = [1, 2, 3, 4, 5, 6].map((n) => `./src/assets/gallery-sm-${n}.jpg`);

const Footer = () => {
  const { user } = useAuth();
  const [email, setEmail] = useState("");

  const quickLinks = user
    ? [
        { to: "/", label: "Home" },
        { to: "/rooms", label: "Rooms" },
        { to: "/my-bookings", label: "My Bookings" },
        { to: "/profile", label: "Profile" },
      ]
    : [
        { to: "/", label: "Home" },
        { to: "/rooms", label: "Rooms" },
        { to: "/login", label: "Login" },
        { to: "/register", label: "Register" },
      ];

  const handleSubscribe = (e) => {
    e.preventDefault();
    // TODO: send `email` to your newsletter API here
    setEmail("");
  };

  const headingClass = "mb-6 font-serif text-xl text-white";

  return (
    <footer className="bg-[#0e2a4a] pt-12 text-gray-300">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid gap-12 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Get in touch */}
          <div>
            <h4 className={headingClass}>Get in Touch</h4>
            <p className="mb-3 flex items-start gap-3">
              <FaLocationDot className="mt-1 shrink-0 text-[#c9a45c]" />
              {CONTACT.address}
            </p>
            <p className="mb-3 flex items-start gap-3">
              <FaPhone className="mt-1 shrink-0 text-[#c9a45c]" />
              {CONTACT.phone}
            </p>
            <p className="mb-3 flex items-start gap-3">
              <FaEnvelope className="mt-1 shrink-0 text-[#c9a45c]" />
              {CONTACT.email}
            </p>

            <div className="flex gap-2 pt-2">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded bg-[#c9a45c] text-white transition-colors duration-300 hover:bg-[#b48f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className={headingClass}>Quick Links</h4>
            <nav className="flex flex-col items-start">
              {quickLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="inline-flex items-center gap-2 py-1 transition-all duration-300 hover:translate-x-1 hover:text-[#c9a45c]"
                >
                  <FaAngleRight className="text-sm" aria-hidden="true" />
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Gallery */}
          <div>
            <h4 className={headingClass}>Gallery</h4>
            <div className="grid grid-cols-3 gap-2">
              {GALLERY.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt={`${HOTEL_NAME} gallery photo ${i + 1}`}
                  loading="lazy"
                  className="aspect-square w-full rounded border border-white/30 object-cover p-1"
                />
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className={headingClass}>Newsletter</h4>
            <p className="mb-4">
              Get special room offers and travel tips from {HOTEL_NAME} in your
              inbox.
            </p>
            <form onSubmit={handleSubscribe} className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                aria-label="Email address"
                className="w-full rounded bg-white py-3 pl-4 pr-32 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#c9a45c]"
              />
              <button
                type="submit"
                className="absolute inset-y-2 right-2 rounded bg-[#c9a45c] px-4 font-serif text-white transition-colors duration-300 hover:bg-[#b48f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e2a4a]"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Copyright bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto  max-w-7xl  items-center gap-2 px-4 py-6 text-center text-sm md:flex-row md:justify-between">
          <p>
            &copy; {new Date().getFullYear()}{" "}
            <Link to="/" className="text-[#c9a45c] hover:text-white">
              {HOTEL_NAME}
            </Link>
            . All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
