import Link from "next/link";
import { SectionHead, Icon, btnOutline } from "@/components/ui";
import SiteScan from "./SiteScan";

export const metadata = {
  title: "Loophalt Site Scan — Free Website Security & Stats Report",
  description:
    "One click, full report: scan any website for security headers, exposed .env/.git files, admin panels, HTTPS, speed, tech stack and SEO basics — with a score out of 100 and a fix for every issue. Free, no sign-up.",
  keywords: [
    "website security checker",
    "site scan",
    "security headers checker",
    "exposed env checker",
    "website vulnerability scanner free",
    "loophalt",
  ],
  alternates: { canonical: "https://frinjo.me/site-scan" },
  openGraph: {
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "WebStore Pro — Frinjo" }],
    title: "Loophalt Site Scan — Free Website Security Report | WebStore Pro",
    description:
      "Enter any site, click once: overall score, security headers, exposed paths, speed, tech stack and SEO — every finding with its fix.",
    url: "https://frinjo.me/site-scan",
    type: "website",
  },
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Loophalt Site Scan",
  applicationCategory: "SecurityApplication",
  operatingSystem: "Web",
  url: "https://frinjo.me/site-scan",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: { "@type": "Organization", name: "WebStore Pro", url: "https://frinjo.me" },
  description:
    "Free one-click website scanner: security headers, exposed sensitive files, admin panels, HTTPS, response time, tech stack and SEO basics, scored out of 100 with a fix for every finding.",
};

const FAQS: [string, string][] = [
  [
    "What does Loophalt Site Scan check?",
    "One scan checks HTTPS, the five core security headers (HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy), whether sensitive paths like /.env, /.git/config and cloud credential files are publicly reachable, admin panel exposure, cookie flags, response time, page size, detected tech stack, and SEO basics like title, meta description, canonical, robots.txt and sitemap.xml.",
  ],
  [
    "Is it safe to scan my site?",
    "Yes. The scanner only makes ordinary public requests, the same kind a browser or search engine makes. Sensitive-path probes check the HTTP status only — file contents are never downloaded, stored or shown.",
  ],
  [
    "What is a good score?",
    "90+ is excellent, 80–89 is solid, 70–79 means a few headers or SEO basics are missing, and below 55 usually means HTTPS or exposed-file problems that should be fixed today. Every finding in the report comes with a one-line fix.",
  ],
  [
    "How is this different from Loophalt?",
    "Loophalt scans your code for security holes before you ship. Site Scan checks the live website the way an attacker or a search engine sees it. Together they cover both sides — code and production.",
  ],
];

export default function SiteScanPage() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }} />
      <SectionHead
        asH1
        eyebrow="Loophalt · Free tool"
        title="Site Scan — your whole site report in one click"
        sub="Enter any website and get the full picture: overall score, security headers, exposed files, admin panels, speed, tech stack and SEO — every issue with its fix. Free, no sign-up."
      />
      <SiteScan />

      <section className="mt-16 grid sm:grid-cols-3 gap-4">
        {[
          { icon: "shield", title: "Security first", text: "Missing CSP/HSTS, exposed .env or .git, reachable admin panels and weak cookie flags — flagged worst-first with fixes." },
          { icon: "bolt", title: "Speed & stats", text: "Response time, HTML size, redirect chain and a performance score, measured live on every scan." },
          { icon: "search", title: "SEO & tech", text: "Title, meta, canonical, robots.txt, sitemap — plus the platform stack detected behind the site." },
        ].map((f) => (
          <div key={f.title} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <span className="text-orange-600"><Icon name={f.icon} className="w-8 h-8" /></span>
            <h2 className="font-display text-lg font-bold text-stone-900 mt-3">{f.title}</h2>
            <p className="text-stone-600 text-sm mt-2">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="mt-16 max-w-3xl mx-auto">
        <h2 className="font-display text-2xl font-bold text-stone-900 text-center mb-6">Frequently asked questions</h2>
        <div className="space-y-4">
          {FAQS.map(([q, a]) => (
            <div key={q} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-stone-900">{q}</h3>
              <p className="text-stone-600 text-sm mt-2">{a}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-3 mt-10">
          <Link href="/loophalt" className={btnOutline}>Loophalt code scanner</Link>
          <Link href="/botview" className={btnOutline}>BotView SEO checker</Link>
          <Link href="/tools" className={btnOutline}>All free tools</Link>
        </div>
      </section>

      <section className="mt-16 max-w-3xl mx-auto">
        <h2 className="font-display text-2xl font-bold text-stone-900 text-center mb-2">Open source on GitHub</h2>
        <p className="text-stone-600 text-center mb-6">The tools behind this scanner are open source — read the code, star the repos, or open an issue.</p>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { name: "loophalt/loophalt", href: "https://github.com/loophalt/loophalt", text: "Loophalt — the zero-dependency code security scanner this page is named after." },
            { name: "loophalt/hukix", href: "https://github.com/loophalt/hukix", text: "Hukix — the coding agent that writes, runs and verifies code before delivery." },
            { name: "loophalt/seo-agent-tools", href: "https://github.com/loophalt/seo-agent-tools", text: "SEO Agent Tools — BotView and the open-source SEO toolkit behind this site." },
            { name: "loophalt/mergegate", href: "https://github.com/loophalt/mergegate", text: "MergeGate — verified merges: PRs checked locally before they land." },
          ].map((r) => (
            <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer"
              className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm hover:border-orange-500 transition block">
              <p className="font-bold text-orange-700">{r.name} ↗</p>
              <p className="text-stone-600 text-sm mt-2">{r.text}</p>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
