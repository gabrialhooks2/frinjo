import { BRAND, FAQS } from "@/lib/content";
import { SectionHead, Icon } from "@/components/ui";
import PricingCards from "@/components/PricingCards";

export const metadata = {
  title: "Pricing — Website Packages from $80",
  description:
    "Transparent website pricing: Starter $80 (5 days), Business $150 (7 days), Pro $300 (10 days). Full stack websites with admin panel, COD & WhatsApp ordering.",
  alternates: { canonical: "https://frinjo.me/pricing" },
  openGraph: {
    title: "Pricing — Website Packages from $80 | WebStore Pro",
    description:
      "Transparent website pricing: Starter $80 (5 days), Business $150 (7 days), Pro $300 (10 days). Full stack websites with admin panel, COD & WhatsApp ordering.",
    url: "https://frinjo.me/pricing",
    type: "website",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "WebStore Pro pricing — website packages from $80" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing — Website Packages from $80 | WebStore Pro",
    description:
      "Transparent website pricing: Starter $80 (5 days), Business $150 (7 days), Pro $300 (10 days). Full stack websites with admin panel, COD & WhatsApp ordering.",
    images: ["/og-default.jpg"],
  },
};

const pricingFaqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.slice(0, 4).map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://frinjo.me/" },
    { "@type": "ListItem", position: 2, name: "Pricing", item: "https://frinjo.me/pricing" },
  ],
};

export default function PricingPage() {
  const waHref = `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(
    "Hi, I'm interested in a website package (from $80). Please share the details."
  )}`;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingFaqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <section className="bg-orange-50 dot-grid py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700 mb-3">Packages</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-stone-900">Simple, honest packages</h1>
          <p className="mt-4 text-stone-600 max-w-2xl mx-auto">
            One-time payment. You own the website, the domain and everything on it. No monthly fees to me, ever.
          </p>
        </div>
      </section>

      <section className="py-16 bg-stone-50">
        <div className="max-w-6xl mx-auto px-4">
          <PricingCards />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              ["Honest pricing", "I quote every project personally on WhatsApp before we start — no surprises, no hidden costs. Domain & hosting (~$15/yr) are the only extras, paid directly to the provider."],
              ["You own everything", "Full source code, admin access and credentials are handed over to you on launch day."],
              ["Free revisions", "Every package includes revision rounds — I don't stop until you're happy with the result."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-2xl bg-white border border-stone-200 p-6 flex gap-4">
                <Icon name="shield" className="w-8 h-8 text-orange-700 shrink-0" />
                <div>
                  <h3 className="font-bold text-stone-900 mb-1">{t}</h3>
                  <p className="text-sm text-stone-600">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          <SectionHead eyebrow="Payment" title="How payment works" />
          <div className="space-y-4 text-stone-600 leading-relaxed">
            <p>
              You pay me for the website via Payoneer, Binance Pay, JazzCash or Easypaisa —
              the same methods shown at checkout on this site. Packages are one-time:
              Starter $80 (5-day delivery), Business $150 (7-day delivery) and Pro $300
              (10-day delivery), with support included after launch. Domain and hosting
              (around $15 a year) are paid by you directly to the provider, so the site,
              domain and code are 100% yours.
            </p>
            <p>
              That is separate from how your customers pay you. Your store can accept Cash on
              Delivery, JazzCash/Easypaisa and WhatsApp orders, and card gateways such as
              Stripe or PayPal can be connected to your own merchant account so customer
              payments go straight to you, tracked against each order in your admin panel.
            </p>
            <p>
              Every project is quoted personally by Muhammad Raza Haider, the full stack web
              developer behind WebStore Pro, before we start — message me on WhatsApp
              (+92 325 8774221) or email (neilsonsmarry@gmail.com) and I will confirm the
              right package for your business with no hidden costs.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-stone-50">
        <div className="max-w-3xl mx-auto px-4">
          <SectionHead eyebrow="FAQ" title="Pricing questions" />
          <div className="space-y-4">
            {FAQS.slice(0, 4).map((f) => (
              <details key={f.q} className="group rounded-2xl border border-stone-200 bg-stone-50 open:bg-white open:shadow-sm transition">
                <summary className="cursor-pointer list-none px-6 py-5 font-semibold text-stone-900 flex justify-between items-center gap-4">
                  {f.q}
                  <span className="text-orange-700 text-xl group-open:rotate-45 transition shrink-0">+</span>
                </summary>
                <p className="px-6 pb-6 text-stone-600 text-sm leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="text-center mt-10">
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-green-600 text-white font-bold px-8 py-4 hover:bg-green-700 transition">
              Chat on WhatsApp — Packages from $80 <Icon name="arrow" className="w-5 h-5" />
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
