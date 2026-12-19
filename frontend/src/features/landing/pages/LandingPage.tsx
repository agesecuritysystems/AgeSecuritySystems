import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../auth/hooks/useAuth";

const productCategories = [
  {
    title: "CCTV Cameras",
    description:
      "HD, IP, dome, bullet, PTZ, and night-vision surveillance cameras built for homes, offices, and warehouses.",
    tag: "Surveillance",
  },
  {
    title: "DVR & NVR Systems",
    description:
      "Multi-channel digital and network video recorders with reliable storage retention and remote mobile viewing.",
    tag: "Recording",
  },
  {
    title: "PoE Switches & Networking",
    description:
      "Managed and unmanaged PoE switches, Cat6 cabling, racks, and power backups for uninterrupted camera uptime.",
    tag: "Infrastructure",
  },
  {
    title: "Security Locks & Accessories",
    description:
      "Smart door locks, biometric access control, video door phones, BNC/DC connectors, and weatherproof enclosures.",
    tag: "Access Control",
  },
];

const serviceOfferings = [
  {
    title: "CCTV Installation & Setup",
    description:
      "End-to-end site survey, structured cabling, camera positioning, NVR configuration, and mobile app onboarding.",
  },
  {
    title: "Repair & Diagnostics",
    description:
      "Fast troubleshooting for offline cameras, HDD storage faults, power supply issues, and network drops.",
  },
  {
    title: "Annual Maintenance Contracts (AMC)",
    description:
      "Scheduled preventive health checks, lens cleaning, firmware updates, and priority on-site support.",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 3 20 6v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3Z" />
                <path d="m8.5 12 2.3 2.3 4.8-5" />
              </svg>
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-white">
                Age Security Systems
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">
                Security. Simplified.
              </span>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex">
            <a href="#products" className="transition hover:text-white">
              Products
            </a>
            <a href="#services" className="transition hover:text-white">
              Services &amp; AMC
            </a>
            <a href="#contact" className="transition hover:text-white">
              Support
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-white">{user.name}</p>
                <p className="text-[11px] text-slate-400">{user.email}</p>
              </div>
            )}
            <Link
              to="/dashboard"
              className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
              Dashboard
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={signingOut}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 disabled:opacity-50"
            >
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <main>
        <section className="relative overflow-hidden border-b border-slate-800/70">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-blue-600/15 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Signed in{user?.name ? ` as ${user.name}` : ""}
              </span>

              <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Complete CCTV &amp; Security Solutions for{" "}
                <span className="text-blue-400">Homes, Offices &amp; Dealers</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300">
                Explore enterprise-grade CCTV cameras, DVR/NVR recorders, PoE networking
                hardware, access locks, professional installation, and Annual Maintenance
                Contracts from Age Security Systems.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/dashboard"
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  Open Dashboard
                </Link>
                <a
                  href="#products"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  Browse Equipment
                </a>
                <a
                  href="#services"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  Installation &amp; AMC
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Product catalog overview */}
        <section id="products" className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
              Hardware &amp; Equipment
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              What We Supply
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {productCategories.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-blue-500/40"
              >
                <span className="inline-block rounded-md border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300">
                  {item.tag}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Services & AMC */}
        <section
          id="services"
          className="border-t border-slate-800/70 bg-slate-900/30"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                Field Operations
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Installation, Repair &amp; AMC Care
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {serviceOfferings.map((service) => (
                <div
                  key={service.title}
                  className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6"
                >
                  <h3 className="text-lg font-semibold text-white">{service.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact / Support CTA */}
        <section id="contact" className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="flex flex-col justify-between gap-6 rounded-3xl border border-blue-500/25 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/50 p-8 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Need a site survey or dealer quote?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Reach out to our team for custom surveillance layouts, bulk equipment
                pricing, or Annual Maintenance Contract coverage.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="mailto:support@agesecuritysystems.com?subject=Security%20Enquiry"
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Request a Quote
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Age Security Systems. All rights reserved.
      </footer>
    </div>
  );
}
