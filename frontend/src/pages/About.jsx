import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  Wifi,
  UtensilsCrossed,
  Waves,
  Dumbbell,
  ParkingCircle,
  ConciergeBell,
  Quote,
  ArrowRight,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const stats = [
  { label: "Years of Hospitality", value: "18+" },
  { label: "Rooms & Suites", value: "120" },
  { label: "Happy Guests", value: "45K+" },
  { label: "Global Awards", value: "12" },
];

const amenities = [
  {
    icon: Wifi,
    title: "High-Speed WiFi",
    description: "Complimentary fiber internet across every room and lounge.",
  },
  {
    icon: UtensilsCrossed,
    title: "Fine Dining",
    description: "Chef-curated menus blending local and international cuisine.",
  },
  {
    icon: Waves,
    title: "Infinity Pool",
    description: "A rooftop pool with panoramic views, open year-round.",
  },
  {
    icon: Dumbbell,
    title: "Fitness Studio",
    description: "Fully equipped gym with personal trainers on request.",
  },
  {
    icon: ParkingCircle,
    title: "Valet Parking",
    description: "Secure, complimentary parking for every guest.",
  },
  {
    icon: ConciergeBell,
    title: "24/7 Concierge",
    description: "Round-the-clock assistance for bookings, tours, and more.",
  },
];

const About = () => {
  return (
    <main className="min-h-screen bg-white pt-20">
      {/* Hero */}
      <section className="relative flex h-[70vh] min-h-[480px] items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0e2a4a]/80 via-[#0e2a4a]/70 to-[#0e2a4a]" />

        <motion.div
          initial="hidden"
          animate="show"
          variants={stagger}
          className="relative mx-auto max-w-3xl px-4 text-center"
        >
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a45c]/40 bg-[#c9a45c]/10 px-4 py-1.5 text-xs font-medium tracking-widest text-[#c9a45c]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            OUR STORY
          </motion.span>

          <motion.h1
            variants={fadeUp}
            className="mt-6 font-serif text-4xl leading-tight text-white sm:text-5xl md:text-6xl"
          >
            Where Every Stay Becomes
            <span className="text-[#c9a45c]"> a Memory</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-6 max-w-xl text-lg text-slate-200"
          >
            DreamHotel has been crafting unforgettable stays since 2007 —
            blending timeless elegance with modern comfort in the heart of
            the city.
          </motion.p>
        </motion.div>
      </section>

      {/* Stats bar */}
      <section className="relative -mt-1 bg-[#0e2a4a]">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          variants={stagger}
          className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 py-12 sm:grid-cols-4"
        >
          {stats.map((stat) => (
            <motion.div key={stat.label} variants={fadeUp} className="text-center">
              <p className="font-serif text-3xl text-[#c9a45c] sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs uppercase tracking-wide text-slate-300 sm:text-sm">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Story section with image */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <img
              src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80"
              alt="DreamHotel lobby interior"
              className="h-[420px] w-full rounded-2xl object-cover shadow-xl"
            />
            <div className="absolute -bottom-6 -right-6 hidden max-w-[220px] rounded-xl bg-white p-5 shadow-lg sm:block">
              <div className="flex items-center gap-1 text-[#c9a45c]">
                {"★★★★★".split("").map((star, i) => (
                  <span key={i}>{star}</span>
                ))}
              </div>
              <p className="mt-2 text-sm text-slate-600">
                "A truly unforgettable experience from check-in to checkout."
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-[#c9a45c]">
              Since 2007
            </span>
            <h2 className="mt-3 font-serif text-3xl text-[#0e2a4a] sm:text-4xl">
              A Legacy Built on Comfort
            </h2>
            <p className="mt-5 leading-relaxed text-slate-600">
              What began as a single boutique property has grown into one of
              the city's most celebrated hotels. Every corner of DreamHotel
              is designed with intention — from hand-selected furnishings to
              a team dedicated to anticipating your every need.
            </p>
            <p className="mt-4 leading-relaxed text-slate-600">
              Our philosophy is simple: luxury should feel personal. Whether
              you're here for a weekend escape or an extended stay, we
              tailor every detail to make it feel like home — only better.
            </p>

            <blockquote className="mt-8 border-l-2 border-[#c9a45c] pl-5">
              <Quote className="h-5 w-5 text-[#c9a45c]" />
              <p className="mt-2 font-serif text-lg italic text-[#0e2a4a]">
                "Hospitality is not a service. It's a feeling we create in
                every guest."
              </p>
              <footer className="mt-2 text-sm text-slate-500">
                — Founder, DreamHotel
              </footer>
            </blockquote>
          </motion.div>
        </div>
      </section>

      {/* Amenities */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-xl text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-[#c9a45c]">
              What We Offer
            </span>
            <h2 className="mt-3 font-serif text-3xl text-[#0e2a4a] sm:text-4xl">
              Amenities & Experiences
            </h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {amenities.map(({ icon: Icon, title, description }) => (
              <motion.div
                key={title}
                variants={fadeUp}
                className="group rounded-2xl bg-white p-7 shadow-sm ring-1 ring-slate-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0e2a4a] text-[#c9a45c] transition-transform duration-300 group-hover:scale-105">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-serif text-xl text-[#0e2a4a]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative mb-10 overflow-hidden bg-[#0e2a4a] py-10">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #c9a45c 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="relative mx-auto max-w-2xl px-4 text-center"
        >
          <h2 className="font-serif text-3xl text-white sm:text-4xl">
            Ready to Experience DreamHotel?
          </h2>
          <p className="mt-4 text-slate-300">
            Book your stay today and discover why our guests keep coming back.
          </p>
          <Link
            to="/rooms"
            className="group mt-8 inline-flex items-center gap-2 rounded-md bg-[#c9a45c] px-8 py-3.5 font-serif tracking-wide text-[#0e2a4a] shadow-sm transition-all duration-300 hover:bg-[#b48f4a] hover:shadow-md"
          >
            Explore Our Rooms
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </section>
    </main>
  );
};

export default About;