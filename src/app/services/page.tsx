import Link from "next/link";
import { SERVICES } from "@/lib/content";
import { SectionHead, Icon, btnPrimary } from "@/components/ui";

export const metadata = {
  title: "Web Development Services — Full Stack",
  description:
    "Web development services: full stack and business websites, admin panels, payments (COD, JazzCash, WhatsApp ordering) and WhatsApp ordering — delivered in days.",
  alternates: { canonical: "https://frinjo.me/services" },
  openGraph: {
    title: "Web Development Services — Full Stack | WebStore Pro",
    description:
      "Web development services: full stack and business websites, admin panels, payments (COD, JazzCash, WhatsApp ordering) and WhatsApp ordering — delivered in days.",
    url: "https://frinjo.me/services",
    type: "website",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "WebStore Pro web development services — full stack websites" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Web Development Services — Full Stack | WebStore Pro",
    description:
      "Web development services: full stack and business websites, admin panels, payments (COD, JazzCash, WhatsApp ordering) and WhatsApp ordering — delivered in days.",
    images: ["/og-default.jpg"],
  },
};

const PROCESS = [
  ["Tell me about your project", "Fill the contact form or message me on WhatsApp with your business details and products."],
  ["I design & build", "You approve the design, then I build your complete website — usually within 5–10 days."],
  ["Review & launch", "You review everything, I make revisions, then we launch your site and I show you how to run it."],
];

export default function ServicesPage() {
  return (
    <>
      <section className="bg-orange-50 dot-grid py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700 mb-3">Services</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-stone-900">What I can build for you</h1>
          <p className="mt-4 text-stone-600 max-w-2xl">Six core services, one goal: a website that brings you customers and sales.</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 grid gap-5 md:grid-cols-2">
          {SERVICES.map((s, i) => (
            <Link
              key={s.slug}
              href={`/services/${s.slug}`}
              className="rounded-3xl border border-stone-200 p-8 hover:shadow-xl hover:border-orange-200 transition flex gap-6 group"
            >
              <div className="shrink-0">
                <span className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-800 grid place-items-center">
                  <Icon name={s.icon} className="w-7 h-7" />
                </span>
                <p className="text-center font-display font-bold text-stone-400 mt-2 text-lg">{String(i + 1).padStart(2, "0")}</p>
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-stone-900 mb-3 group-hover:text-orange-800 transition">{s.title}</h2>
                <p className="text-stone-600 leading-relaxed">{s.desc}</p>
                <span className="inline-flex items-center gap-1 mt-4 text-sm font-bold text-orange-800">
                  View details <Icon name="arrow" className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="py-16 bg-stone-50">
        <div className="max-w-4xl mx-auto px-4">
          <SectionHead eyebrow="How it works" title="Simple 3-step process" />
          <div className="grid gap-5 md:grid-cols-3">
            {PROCESS.map(([t, d], i) => (
              <div key={t} className="rounded-2xl bg-white border border-stone-200 p-7">
                <span className="w-10 h-10 rounded-full bg-orange-400 text-orange-950 font-display font-bold grid place-items-center mb-4">{i + 1}</span>
                <h3 className="font-bold text-stone-900 mb-2">{t}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/contact" className={btnPrimary}>Start Step 1 — It's Free <Icon name="arrow" className="w-5 h-5" /></Link>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <SectionHead eyebrow="Packages & payment" title="What it costs, and how payment works" />
          <div className="space-y-4 text-stone-600 leading-relaxed">
            <p>
              Every service above is delivered inside one of three one-time packages:
              Starter at $80 with 5-day delivery, Business at $150 with 7-day delivery, and
              Pro at $300 with 10-day delivery. There are no monthly fees to me, and you own
              the domain, hosting and code outright. Domain and hosting (around $15 a year)
              are paid by you directly to the provider, so nothing is locked to my accounts.
            </p>
            <p>
              You pay me for the build via Payoneer, Binance Pay, JazzCash or Easypaisa — the
              same methods shown at checkout on this site. That is separate from how your
              customers pay you: your store can take Cash on Delivery, JazzCash/Easypaisa and
              WhatsApp orders, and card gateways such as Stripe or PayPal can be connected to
              your own merchant account so customer payments go straight to you.
            </p>
            <p>
              I am Muhammad Raza Haider, a full stack web developer working remote-first and
              serving clients worldwide with a US focus. You talk directly to me on WhatsApp
              (+92 325 8774221) or email (neilsonsmarry@gmail.com) — no account managers, no
              hand-offs, and every project is quoted personally before we start.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
