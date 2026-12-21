import Link from "next/link";
import { BRAND } from "@/lib/content";
import { SectionHead, btnPrimary, Icon } from "@/components/ui";

export const metadata = {
  title: "Editorial Policy",
  description: `Editorial Policy of ${BRAND.name}: who writes and reviews our content, how we source facts, handle corrections, and keep advertising separate from editorial decisions.`,
  alternates: { canonical: "https://frinjo.me/editorial-policy" },
};

const SECTIONS: { h: string; body: string[] }[] = [
  {
    h: "1. Who operates this site",
    body: [
      `${BRAND.name} (frinjo.me) is operated by Muhammad Raza Haider, a full stack web developer working remote-first and serving clients worldwide with a US focus. He is the person responsible for the content, tools and services published on this site.`,
      `You can reach the operator directly at ${BRAND.email} or through the WhatsApp and contact options on our Contact page. There are no account managers or hand-offs — the person who answers is the person who builds and maintains this site.`,
    ],
  },
  {
    h: "2. How content is created",
    body: [
      "Articles, guides and tool pages on this site are written and maintained by the operator, drawing on direct experience building production websites, online stores and the free tools published here.",
      "Where a page states prices, fees, eligibility rules or other facts that change over time, we check them against the primary source (the bank, government department, platform or provider concerned) before publishing, and we show the year the figures apply to.",
      "Calculators and checkers show their inputs, formulas or method on the page itself, so you can verify the result instead of trusting a black box.",
    ],
  },
  {
    h: "3. Sources and accuracy",
    body: [
      "- Primary sources first: official provider, bank, government or platform pages beat secondary summaries.",
      "- If a figure cannot be verified against a primary source, we either leave it out or clearly label it as an estimate.",
      "- We do not invent statistics, reviews, client results or rankings. Testimonials and project examples shown on this site refer to real work.",
      "- Headlines may highlight the most useful finding of an article, but they must remain true to what the article actually proves.",
    ],
  },
  {
    h: "4. Updates and corrections",
    body: [
      "Prices, fees and rules change. We review and update articles when the underlying facts change, and the year in the title reflects the period the content was last checked for.",
      `If you spot an error — a wrong fee, an outdated rule, a broken tool — email ${BRAND.email} with the page URL and what is wrong. Verified corrections are made promptly and the page is updated rather than silently left wrong.`,
    ],
  },
  {
    h: "5. Advertising and independence",
    body: [
      "This site displays advertising, including Google AdSense, on content pages to keep the free tools free. Advertising does not influence what we publish, which tools we build, or the conclusions of any article or checker.",
      "We do not sell paid placements inside articles or tool results. If a page ever contains a sponsored or affiliate link, it will be labelled as such on that page.",
      "Legal and policy pages (Privacy Policy, Terms of Service and this Editorial Policy) carry no advertising code.",
    ],
  },
  {
    h: "6. Tools and calculators",
    body: [
      "Our calculators and checkers are provided for general information and planning. They are not financial, legal or tax advice, and results depend on the inputs you enter and the rates in effect at the time.",
      "Where a tool processes a URL or file you submit, the page states what is sent to our server and what stays in your browser.",
    ],
  },
  {
    h: "7. Contact",
    body: [
      `Questions about this policy, a correction, or anything published on ${BRAND.name}: email ${BRAND.email} or use the Contact page.`,
    ],
  },
];

export default function EditorialPolicyPage() {
  return (
    <>
      <section className="bg-orange-50 dot-grid py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700 mb-3">Legal</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-stone-900">Editorial Policy</h1>
          <p className="mt-4 text-stone-600">Effective date: December 21, 2026</p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-stone-600 leading-relaxed mb-10">
            {BRAND.name} publishes practical guides, calculators and free tools for small
            businesses. This policy explains who is responsible for that content, how facts are
            sourced and checked, how corrections are handled, and how advertising is kept
            separate from editorial decisions.
          </p>
          <div className="space-y-10">
            {SECTIONS.map((s) => (
              <div key={s.h}>
                <h2 className="font-display text-2xl font-bold text-stone-900 mb-4">{s.h}</h2>
                <div className="space-y-3">
                  {s.body.map((p, i) =>
                    p.startsWith("- ") ? (
                      <p key={i} className="text-stone-600 leading-relaxed pl-5 relative">
                        <span className="absolute left-0 text-orange-500 font-bold">•</span>
                        {p.slice(2)}
                      </p>
                    ) : (
                      <p key={i} className="text-stone-600 leading-relaxed">{p}</p>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 rounded-3xl bg-orange-50 border border-orange-200 p-8 text-center">
            <SectionHead eyebrow="Spot an error?" title="Tell us and we will fix it" />
            <Link href="/contact" className={btnPrimary}>
              Contact Us <Icon name="arrow" className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
