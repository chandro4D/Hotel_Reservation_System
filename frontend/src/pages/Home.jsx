import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaBurger,
  FaCakeCandles,
  FaCar,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaDoorOpen,
  FaDumbbell,
  FaEnvelope,
  FaHeartPulse,
  FaLocationDot,
  FaPaperPlane,
  FaPersonSwimming,
  FaPhone,
  FaTrophy,
  FaUserCheck,
  FaUserGroup,
  FaUtensils,
  FaWifi,
} from "react-icons/fa6";

const HOTEL_NAME = "Dream Hotel";

const CONTACT = {
  address: "123 Street, Khulna, Bangladesh",
  phone: "+019 555 55555",
  email: "info@dreamhotel.com",
  hours: "Front desk open 24/7",
};

const MAP_EMBED_URL = "";

const SLIDES = [
  {
    image: "./src/assets/carousel-1.jpg",
    title: `Welcome to ${HOTEL_NAME}`,
    text: "Find and book your room easily.",
  },
  {
    image: "./src/assets/carousel-2.jpg",
    title: "Stay in Comfort and Style",
    text: "Standard rooms, Deluxe rooms and Suites for every kind of stay.",
  },
  {
    image: "./src/assets/carousel-3.jpg",
    title: `Escape to Pure Paradise`,
    text: "Luxury Villas Above Turquoise Waters.",
  },
];

const FACTS = [
  { Icon: FaDoorOpen, value: "120", label: "Total Rooms" },
  { Icon: FaUserCheck, value: "5000+", label: "Happy Guests" },
  { Icon: FaUserGroup, value: "45", label: "Team Members" },
  { Icon: FaTrophy, value: "12", label: "Awards Won" },
];

const FEATURES = [
  {
    Icon: FaCar,
    title: "Pick & Drop Facility",
    text: "Comfortable transport to and from the airport or station.",
  },
  {
    Icon: FaBurger,
    title: "Breakfast Included",
    text: "Start every morning with a fresh breakfast at no extra cost.",
  },
  {
    Icon: FaWifi,
    title: "High Speed Wifi",
    text: "Stay connected in every room and in all common areas.",
  },
  {
    Icon: FaPersonSwimming,
    title: "Swimming Pool",
    text: "Cool off or unwind in our pool, open throughout the day.",
  },
];

const ACTIVITIES = [
  {
    Icon: FaUtensils,
    title: "Food & Restaurant",
    text: "Enjoy fresh local and international dishes prepared by our kitchen team.",
  },
  {
    Icon: FaHeartPulse,
    title: "Beauty & Health",
    text: "Relax with spa and wellness treatments during your stay.",
  },
  {
    Icon: FaDumbbell,
    title: "Fitness Center",
    text: "Keep up your routine in a fully equipped gym.",
  },
  {
    Icon: FaCakeCandles,
    title: "Event Rooms",
    text: "Host birthdays, meetings and celebrations in our event spaces.",
  },
];

const container = "mx-auto max-w-7xl px-4";
const eyebrow = "font-serif text-xl italic text-[#c9a45c]";
const sectionTitle = "font-serif text-4xl text-[#0e2a4a] md:text-5xl";
const primaryBtn =
  "inline-flex items-center justify-center rounded-md bg-[#c9a45c] px-8 py-3 font-serif tracking-wide text-[#0e2a4a] transition-colors duration-300 hover:bg-[#b48f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e2a4a] focus-visible:ring-offset-2";
const fieldClass =
  "w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-gray-800 placeholder-gray-400 transition focus:border-[#c9a45c] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]/40";

const EMPTY_CONTACT = {
  name: "",
  email: "",
  mobile: "",
  subject: "",
  message: "",
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const Home = () => {
  const [current, setCurrent] = useState(0);
  const [contact, setContact] = useState(EMPTY_CONTACT);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setTimeout(() => {
      setCurrent((index) => (index + 1) % SLIDES.length);
    }, 6000);

    return () => clearTimeout(timer);
  }, [current]);

  const goToPrev = () =>
    setCurrent((index) => (index - 1 + SLIDES.length) % SLIDES.length);
  const goToNext = () => setCurrent((index) => (index + 1) % SLIDES.length);

  const handleContactChange = (e) => {
    setContact({ ...contact, [e.target.name]: e.target.value });
    setSent(false);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContact(EMPTY_CONTACT);
    setSent(true);
  };

  return (
    <main>
      <section
        className="relative h-screen min-h-[600px] overflow-hidden bg-[#0e2a4a]"
        aria-roledescription="carousel"
        aria-label={`${HOTEL_NAME} highlights`}
      >
        <AnimatePresence>
          {SLIDES.map((slide, index) => {
            const active = index === current;
            const Heading = index === 0 ? "h1" : "h2";

            if (!active) return null;

            return (
              <motion.div
                key={slide.title}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                className="absolute inset-0"
              >
                <img
                  src={slide.image}
                  alt=""
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-[#0e2a4a]/50 px-4 text-center">
                  <motion.div
                    initial="hidden"
                    animate="show"
                    variants={stagger}
                    className="max-w-3xl"
                  >
                    <motion.div variants={fadeUp}>
                      <Heading className="font-serif text-4xl text-white sm:text-5xl lg:text-7xl">
                        {slide.title}
                      </Heading>
                    </motion.div>
                    <motion.p
                      variants={fadeUp}
                      className="mb-8 mt-4 text-lg text-white/90 sm:text-2xl"
                    >
                      {slide.text}
                    </motion.p>
                    <motion.div variants={fadeUp}>
                      <Link to="/rooms" className={`${primaryBtn} py-3.5`}>
                        Browse Rooms
                      </Link>
                    </motion.div>
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        <button
          type="button"
          onClick={goToPrev}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] sm:left-6"
        >
          <FaChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={goToNext}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] sm:right-6"
        >
          <FaChevronRight aria-hidden="true" />
        </button>

        <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center gap-2">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === current}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                index === current ? "w-8 bg-[#c9a45c]" : "w-2.5 bg-white/60"
              }`}
            />
          ))}
        </div>
      </section>

      <motion.section
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.25 }}
        variants={stagger}
        className="py-20"
      >
        <div className={`${container} grid gap-12 lg:grid-cols-12`}>
          <motion.div
            variants={fadeUp}
            className="relative min-h-[320px] lg:col-span-5"
          >
            <img
              src="./src/assets/about.jpg"
              alt={`${HOTEL_NAME} building and grounds`}
              loading="lazy"
              className="absolute inset-0 h-full w-full rounded-lg bg-gray-200 object-cover"
            />
          </motion.div>

          <motion.div variants={fadeUp} className="lg:col-span-7">
            <p className={eyebrow}>Welcome</p>
            <h2 className={`${sectionTitle} mt-1`}>{HOTEL_NAME}</h2>
            <h3 className="mt-2 font-serif text-2xl text-[#0e2a4a]">
              Comfort you can book in minutes
            </h3>
            <h4 className="mb-6 mt-1 text-gray-500">
              Rooms for every kind of stay
            </h4>

            <p className="mb-4 leading-relaxed text-gray-600">
              {HOTEL_NAME} offers clean, comfortable rooms and friendly service
              for guests staying a night or a week. Pick a Standard, Deluxe or
              Suite room, choose your dates, and book online without calling
              ahead.
            </p>
            <p className="leading-relaxed text-gray-600">
              Create an account to manage all your reservations in one place,
              and reach our team any time you need help planning your stay.
            </p>
          </motion.div>
        </div>
      </motion.section>

      <section
        className="bg-[#0e2a4a] bg-cover bg-center py-16"
        style={{
          backgroundImage:
            "linear-gradient(rgba(14, 42, 74, 0.75), rgba(14, 42, 74, 0.75)), url(/img/carousel-2.jpg)",
        }}
      >
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          variants={stagger}
          className={`${container} grid gap-10 sm:grid-cols-2 lg:grid-cols-4`}
        >
          {FACTS.map(({ Icon, value, label }) => (
            <motion.div key={label} variants={fadeUp} className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded bg-[#c9a45c] text-xl text-[#0e2a4a]">
                <Icon aria-hidden="true" />
              </div>
              <p className="font-serif text-4xl text-white">{value}</p>
              <p className="mt-1 text-lg text-white/90">{label}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="overflow-hidden bg-slate-100">
        <div className={`${container} grid gap-10 lg:grid-cols-3`}>
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.25 }}
            variants={stagger}
            className="py-16 lg:col-span-2 lg:pr-8"
          >
            <motion.p variants={fadeUp} className={eyebrow}>
              Feature
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className={`${sectionTitle} mb-4 mt-1`}
            >
              Relax. Refresh. Renew.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mb-10 max-w-2xl leading-relaxed text-gray-600"
            >
              Everything you need for a smooth stay is already included, so you
              can spend your time resting, exploring or getting work done.
            </motion.p>

            <div className="grid gap-8 md:grid-cols-2">
              {FEATURES.map(({ Icon, title, text }) => (
                <motion.div
                  key={title}
                  variants={fadeUp}
                  className="flex gap-4"
                >
                  <Icon
                    className="mt-1 shrink-0 text-4xl text-[#c9a45c]"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="mb-1 font-serif text-lg text-[#0e2a4a]">
                      {title}
                    </h3>
                    <p className="text-sm leading-relaxed text-gray-600">
                      {text}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="relative -mx-4 min-h-[320px] lg:mx-0"
          >
            <img
              src="./src/assets/feature.jpg"
              alt={`A relaxing space at ${HOTEL_NAME}`}
              loading="lazy"
              className="absolute inset-0 h-[400px] rounded-[8px] mt-12 w-full bg-gray-200 object-cover"
            />
          </motion.div>
        </div>
      </section>

      <section className="py-20">
        <div className={container}>
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            variants={fadeUp}
            className="mx-auto mb-12 max-w-xl text-center"
          >
            <p className={eyebrow}>Activities</p>
            <h2 className={`${sectionTitle} mt-1`}>
              Make the Most of Your Stay
            </h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {ACTIVITIES.map(({ Icon, title, text }) => (
              <motion.div
                key={title}
                variants={fadeUp}
                className="group relative h-full overflow-hidden rounded-lg bg-[#c9a45c] shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 right-0 w-full bg-white transition-[width] duration-500 ease-out group-hover:w-0"
                />

                <div className="relative px-6 py-10 text-center text-gray-600 transition-colors duration-500 group-hover:text-[#0e2a4a]">
                  <Icon
                    className="mx-auto mb-4 text-5xl text-[#c9a45c] transition-colors duration-500 group-hover:text-[#0e2a4a]"
                    aria-hidden="true"
                  />
                  <h3 className="font-serif text-lg text-[#0e2a4a]">{title}</h3>
                  <hr className="mx-auto my-3 h-0.5 w-1/4 border-0 bg-[#c9a45c] transition-colors duration-500 group-hover:bg-[#0e2a4a]" />
                  <p className="text-sm leading-relaxed">{text}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="bg-slate-100">
        <div className={`${container} grid gap-10 py-16 lg:grid-cols-5`}>
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="lg:col-span-3"
          >
            <motion.p variants={fadeUp} className={eyebrow}>
              Contact
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className={`${sectionTitle} mb-4 mt-1`}
            >
              Get in Touch Today
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mb-8 max-w-2xl leading-relaxed text-gray-600"
            >
              Have a question about a room or your booking? Send us a message
              and our team will get back to you.
            </motion.p>

            <motion.form
              variants={fadeUp}
              onSubmit={handleContactSubmit}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={contact.name}
                  onChange={handleContactChange}
                  required
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Your Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={contact.email}
                  onChange={handleContactChange}
                  required
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-mobile"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Mobile
                </label>
                <input
                  id="contact-mobile"
                  name="mobile"
                  type="tel"
                  autoComplete="tel"
                  value={contact.mobile}
                  onChange={handleContactChange}
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={contact.subject}
                  onChange={handleContactChange}
                  className={fieldClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={6}
                  value={contact.message}
                  onChange={handleContactChange}
                  required
                  className={`${fieldClass} resize-y`}
                />
              </div>

              <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center">
                <button type="submit" className={`${primaryBtn} px-10`}>
                  Send Message
                </button>

                <AnimatePresence>
                  {sent && (
                    <motion.p
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      role="status"
                      className="text-sm text-green-700"
                    >
                      Thank you. Your message has been received.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-2"
          >
            {MAP_EMBED_URL ? (
              <div className="h-full min-h-[420px] overflow-hidden rounded-2xl shadow-lg">
                <iframe
                  title={`${HOTEL_NAME} location map`}
                  src={MAP_EMBED_URL}
                  loading="lazy"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            ) : (
              <div className="relative  overflow-hidden rounded-2xl bg-[#0e2a4a] p-8 text-white shadow-lg">
                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.06]"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 1px 1px, #c9a45c 1px, transparent 0)",
                    backgroundSize: "24px 24px",
                  }}
                />
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#c9a45c]/10 blur-3xl" />

                <div className="relative">
                  <p className="font-serif text-2xl text-[#c9a45c]">
                    Visit or Reach Us
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    We're happy to help, any time of day.
                  </p>

                  <div className="mt-8 space-y-4">
                    <a
                      href="https://www.google.com/maps"
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-start gap-4 rounded-xl bg-white/5 p-4 transition-colors duration-300 hover:bg-white/10"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c9a45c]/15 text-[#c9a45c] transition-colors duration-300 group-hover:bg-[#c9a45c] group-hover:text-[#0e2a4a]">
                        <FaLocationDot aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-xs uppercase tracking-wide text-slate-400">
                          Address
                        </span>
                        <span className="block text-sm text-white">
                          {CONTACT.address}
                        </span>
                      </span>
                    </a>

                    <a
                      href={`tel:${CONTACT.phone.replace(/\s+/g, "")}`}
                      className="group flex items-start gap-4 rounded-xl bg-white/5 p-4 transition-colors duration-300 hover:bg-white/10"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c9a45c]/15 text-[#c9a45c] transition-colors duration-300 group-hover:bg-[#c9a45c] group-hover:text-[#0e2a4a]">
                        <FaPhone aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-xs uppercase tracking-wide text-slate-400">
                          Phone
                        </span>
                        <span className="block text-sm text-white">
                          {CONTACT.phone}
                        </span>
                      </span>
                    </a>

                    <a
                      href={`mailto:${CONTACT.email}`}
                      className="group flex items-start gap-4 rounded-xl bg-white/5 p-4 transition-colors duration-300 hover:bg-white/10"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c9a45c]/15 text-[#c9a45c] transition-colors duration-300 group-hover:bg-[#c9a45c] group-hover:text-[#0e2a4a]">
                        <FaEnvelope aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-xs uppercase tracking-wide text-slate-400">
                          Email
                        </span>
                        <span className="block text-sm text-white">
                          {CONTACT.email}
                        </span>
                      </span>
                    </a>

                    <div className="flex items-start gap-4 rounded-xl bg-white/5 p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c9a45c]/15 text-[#c9a45c]">
                        <FaClock aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-xs uppercase tracking-wide text-slate-400">
                          Front Desk
                        </span>
                        <span className="block text-sm text-white">
                          {CONTACT.hours}
                        </span>
                      </span>
                    </div>
                  </div>

                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="mt-8 inline-flex items-center gap-2 rounded-md bg-[#c9a45c] px-6 py-3 font-serif text-sm tracking-wide text-[#0e2a4a] transition-colors duration-300 hover:bg-[#b48f4a]"
                  >
                    <FaPaperPlane aria-hidden="true" />
                    Email Us Directly
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>
    </main>
  );
};

export default Home;
