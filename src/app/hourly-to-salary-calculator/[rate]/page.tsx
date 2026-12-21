import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionHead, Icon, btnPrimary } from "@/components/ui";
import HourlySalary from "../HourlySalary";
import { POPULAR_RATES, rateSlug, breakdown, money, estimateNet } from "../rates";
import { RATE_GUIDES } from "../rate-guides";

export function generateStaticParams() {
  return POPULAR_RATES.map((r) => ({ rate: rateSlug(r) }));
}

function parseRate(slug: string): number | null {
  const m = slug.match(/^(\d+)-an-hour-is-how-much-a-year$/);
  if (!m) return null;
  const n = Number(m[1]);
  return POPULAR_RATES.includes(n) ? n : null;
}

export async function generateMetadata({ params }: { params: Promise<{ rate: string }> }) {
  const { rate } = await params;
  const r = parseRate(rate);
  if (!r) return {};
  const b = breakdown(r, 40, 52);
  return {
    title: `$${r} an Hour Is How Much a Year?`,
    description: `$${r} an hour is ${money(b.annual)} a year at 40 hours a week — ${money(b.weekly)} a week, ${money(b.biweekly)} biweekly, ${money(b.monthly)} a month, before taxes. Free calculator.`,
    keywords: [
      `${r} an hour is how much a year`,
      `$${r} an hour salary`,
      `${r} dollars an hour annual`,
      "hourly to salary",
    ],
    alternates: { canonical: `https://frinjo.me/hourly-to-salary-calculator/${rateSlug(r)}` },
    openGraph: {
      images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "WebStore Pro — Frinjo" }],
      title: `$${r} an Hour = ${money(b.annual)} a Year | WebStore Pro`,
      description: `Full breakdown for $${r}/hour: ${money(b.monthly)}/month, ${money(b.biweekly)} biweekly, ${money(b.weekly)}/week.`,
      url: `https://frinjo.me/hourly-to-salary-calculator/${rateSlug(r)}`,
      type: "website",
    },
  };
}

export default async function RatePage({ params }: { params: Promise<{ rate: string }> }) {
  const { rate } = await params;
  const r = parseRate(rate);
  if (!r) notFound();
  const b = breakdown(r, 40, 52);
  const b50 = breakdown(r, 40, 50);
  const b37 = breakdown(r, 37.5, 52);
  const net = estimateNet(b.annual);

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `$${r} an Hour to Salary Calculator`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    url: `https://frinjo.me/hourly-to-salary-calculator/${rateSlug(r)}`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Organization", name: "WebStore Pro", url: "https://frinjo.me" },
    description: `Converts $${r} per hour to an annual salary. At 40 hours per week and 52 weeks per year, $${r} an hour equals ${money(b.annual)} per year, ${money(b.monthly)} per month, ${money(b.biweekly)} biweekly and ${money(b.weekly)} per week, before taxes. The calculator on the page adjusts for part-time hours and unpaid weeks.`,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://frinjo.me/" },
      { "@type": "ListItem", position: 2, name: "Free Tools", item: "https://frinjo.me/tools" },
      { "@type": "ListItem", position: 3, name: "Hourly to Salary Calculator", item: "https://frinjo.me/hourly-to-salary-calculator" },
      { "@type": "ListItem", position: 4, name: `$${r} an hour`, item: `https://frinjo.me/hourly-to-salary-calculator/${rateSlug(r)}` },
    ],
  };

  const rows: [string, number][] = [
    ["Per day (8-hour day)", b.daily],
    ["Per week", b.weekly],
    ["Every two weeks", b.biweekly],
    ["Per month", b.monthly],
    ["Per year", b.annual],
    ["Per month after tax (est.)", net.monthly],
    ["Per year after tax (est.)", net.annual],
  ];

  const FAQS: [string, string][] = [
    [
      `How much is $${r} an hour per month?`,
      `$${r} an hour is ${money(b.monthly)} a month — the ${money(b.annual)} annual figure divided by 12. On shorter cycles it is ${money(b.biweekly)} every two weeks and ${money(b.weekly)} a week, all before taxes. If you are paid biweekly you get 26 paychecks a year, so two months a year carry a third paycheck.`,
    ],
    [
      `How much is $${r} an hour with overtime?`,
      `At time-and-a-half, overtime pays ${money(r * 1.5)} an hour; double time pays ${money(r * 2)} an hour. Five overtime hours a week at time-and-a-half add ${money(r * 1.5 * 5 * 52)} a year before tax on top of the ${money(b.annual)} base — which is why the same hourly rate can mean very different annual pay.`,
    ],
    [
      `How much is $${r} an hour after taxes?`,
      `About ${money(net.annual)} a year — ${money(net.monthly)} a month — in take-home pay, an effective tax rate of roughly ${net.effectiveRate}%. That estimate uses 2026 federal income tax for a single filer taking the standard deduction, plus FICA (Social Security and Medicare, 7.65%). State income tax, if your state has one, and any benefit deductions come off on top of that, so your exact net depends on where you live and how you file.`,
    ],
    [
      `Is $${r} an hour before or after tax?`,
      `Before tax — every figure on this page is gross pay. Your take-home pay is lower after income tax and, in the US, FICA (Social Security and Medicare, 7.65% for employees), plus any benefit deductions. Gross is the right basis for comparing a wage against a salary offer; budget from your actual net pay.`,
    ],
    [
      `What is $${r} an hour if I work part-time or take time off?`,
      `At 37.5 hours a week, $${r} an hour is ${money(b37.annual)} a year. At full time but with 2 weeks of unpaid time off (50 working weeks), it is ${money(b50.annual)} instead of ${money(b.annual)}. Enter your real hours and weeks in the calculator above and every figure — daily to annual — updates to match.`,
    ],
    [
      `Is $${r} an hour a good wage?`,
      `In gross terms it is ${money(b.annual)} a year for full-time work — judge it against your rent, your city's cost of living and whether the job adds overtime, tips or benefits on top. The honest comparison is annual gross against annual gross: a salaried offer of the same ${money(b.annual)} with paid holidays is worth more than the wage if your time off is unpaid.`,
    ],
  ];

  // --- Rate-specific context: every figure below is computed from THIS rate,
  // so each of the 38 rate pages carries genuinely different analysis. ---
  const minWageAnnual = 7.25 * 40 * 52; // US federal minimum wage, full-time
  const vsMinWage = (b.annual / minWageAnnual).toFixed(1);
  const rentRule = net.monthly * 0.3; // 30%-of-take-home housing guideline
  const saveRule = net.monthly * 0.2; // 50/30/20 savings slice
  const partTime20 = breakdown(r, 20, 52);
  const partTime30 = breakdown(r, 30, 52);
  const overtimeWeekly = r * 40 + r * 1.5 * 5; // 40 regular + 5 OT hours
  const oneDollarRaise = 1 * 40 * 52;
  const nextRound = Math.ceil((b.annual + 1) / 10000) * 10000;
  const rateForNextRound = nextRound / (40 * 52);
  const tier =
    r < 18
      ? {
          label: "entry-level and service work",
          jobs: "retail, food service, warehouse, hospitality and entry-level care roles",
          note: `At ${money(b.annual)} a year gross, budgeting is tight in most US cities: the 30% housing guideline allows about ${money(rentRule)} a month in rent from take-home pay, which realistically means shared housing or a lower-cost area. The fastest lever at this level is hours — overtime at ${money(r * 1.5)} an hour, or a second part-time shift — because a $1-an-hour raise is worth ${money(oneDollarRaise)} a year.`,
        }
      : r < 30
        ? {
            label: "skilled hourly and early-career professional work",
            jobs: "trades apprenticeships, healthcare support, logistics, customer operations and junior office roles",
            note: `${money(b.annual)} a year gross puts a single earner around the edge of comfortable in mid-cost cities: roughly ${money(rentRule)} a month fits the 30% housing guideline, leaving room for the ${money(saveRule)}-a-month savings slice of a 50/30/20 budget if rent stays in check. This is also the band where benefits start to matter as much as the rate — health insurance and paid leave can be worth several dollars an hour on top.`,
          }
        : r < 55
          ? {
              label: "experienced trades and mid-level professional work",
              jobs: "licensed trades, nursing, IT support and administration, sales and supervisory roles",
              note: `At ${money(b.annual)} a year gross, this rate supports a middle-income budget in most areas: about ${money(rentRule)} a month for housing under the 30% guideline and ${money(saveRule)} a month toward savings under 50/30/20. The tax picture changes here too — the effective rate of roughly ${net.effectiveRate}% means each extra overtime hour at ${money(r * 1.5)} is taxed at your marginal bracket, so compare overtime against time off with net, not gross, numbers.`,
            }
          : {
              label: "senior specialist and high-skill contract work",
              jobs: "senior engineering, specialised healthcare, consulting and high-end contract roles",
              note: `${money(b.annual)} a year gross is top-decile hourly territory. Housing at the 30% guideline would be ${money(rentRule)} a month — well above typical rents in most cities — so the binding questions become tax planning and benefits rather than cash flow. At an effective rate near ${net.effectiveRate}%, retirement contributions and HSA/FSA deductions are worth materially more per dollar than at lower rates.`,
            };

  const guide = RATE_GUIDES[r];
  const scheduleRows = [20, 30, 37.5, 40].map((h) => {
    const sb = breakdown(r, h, 52);
    const sn = estimateNet(sb.annual);
    return { hours: h, weekly: sb.weekly, monthly: sb.monthly, annual: sb.annual, netMonthly: sn.monthly };
  });
  const overtimeRow = {
    hours: 45,
    weekly: overtimeWeekly,
    monthly: (overtimeWeekly * 52) / 12,
    annual: overtimeWeekly * 52,
    netMonthly: estimateNet(overtimeWeekly * 52).monthly,
  };
  const cadenceRows: [string, number, string][] = [
    ["Weekly", b.weekly, "52 paychecks a year"],
    ["Every two weeks", b.biweekly, "26 paychecks — two months a year carry a third"],
    ["Twice a month", b.annual / 24, "24 paychecks, same dates each month"],
    ["Monthly", b.monthly, "12 paychecks, the largest single check"],
  ];
  const raiseRows = [1, 2, 5].map((d) => ({
    delta: d,
    rate: r + d,
    annual: breakdown(r + d, 40, 52).annual,
    gain: breakdown(r + d, 40, 52).annual - b.annual,
  }));
  const targetRows = [50000, 75000, 100000].map((t) => ({
    target: t,
    hoursPerWeek: t / (r * 52),
    rateNeeded: t / (40 * 52),
  }));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <section id="top" className="bg-orange-50 dot-grid pt-16 sm:pt-24 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.15em] bg-orange-600 text-white rounded-full px-3 py-1 mb-5">
            40 hrs/week · 52 weeks · Gross pay
          </span>
          <h1 className="font-display text-5xl sm:text-7xl font-bold text-stone-900 leading-tight">
            ${r} an Hour is <span className="text-gold-gradient">{money(b.annual)}</span> a Year
          </h1>
          <p className="mt-5 text-lg text-stone-600 max-w-2xl mx-auto leading-relaxed">
            ${r}/hour × 40 hours × 52 weeks = <strong>{money(b.annual)} a year</strong> before taxes —
            {money(b.monthly)} a month, {money(b.biweekly)} every two weeks, {money(b.weekly)} a week.
            Work different hours? Adjust below and every figure updates.
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="overflow-hidden rounded-3xl border border-stone-200">
            {rows.map(([label, val], i) => (
              <div key={label} className={`flex items-center justify-between px-6 sm:px-8 py-5 ${i % 2 ? "bg-stone-50" : "bg-white"}`}>
                <span className="font-semibold text-stone-600">${r}/hour — {label.toLowerCase()}</span>
                <span className="font-display text-2xl font-bold text-stone-900">{money(val)}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-stone-500">
            After-tax rows are estimates: 2026 federal income tax (single filer, standard deduction) plus FICA
            at 7.65%. State tax is not included, so your real take-home pay will be a little lower in most states.
            The formula behind every gross figure on this page: ${r} × 40 hours × 52 weeks = {money(b.annual)} a year.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-stone-50 border border-stone-100 p-6">
              <p className="font-display text-xl font-bold text-stone-900">{money(b50.annual)} / year</p>
              <p className="mt-1 text-sm text-stone-500">If you take 2 weeks of unpaid time off (50 working weeks)</p>
            </div>
            <div className="rounded-2xl bg-stone-50 border border-stone-100 p-6">
              <p className="font-display text-xl font-bold text-stone-900">{money(b37.annual)} / year</p>
              <p className="mt-1 text-sm text-stone-500">At 37.5 hours a week (a common part-time/full-time boundary)</p>
            </div>
          </div>
        </div>
      </section>

      <HourlySalary initialRate={r} />

      {/* RATE-SPECIFIC ANALYSIS — computed from this exact rate */}
      <section className="py-16 sm:py-20 bg-stone-50 border-t border-stone-100">
        <div className="max-w-3xl mx-auto px-4">
          <SectionHead eyebrow="In real life" title={`What $${r} an hour actually means`} />
          <div className="space-y-5 text-stone-600 leading-relaxed text-left">
            <p>
              ${r} an hour is typical of {tier.label} — {tier.jobs}. Full-time, it works out to{" "}
              {money(b.annual)} a year gross, which is about {vsMinWage}× the US federal minimum wage
              ($7.25 an hour, or {money(minWageAnnual)} a year full-time). After estimated federal tax
              and FICA, take-home pay is roughly {money(net.monthly)} a month.
            </p>
            <p>{tier.note}</p>
            <h3 className="font-display text-2xl font-bold text-stone-900 pt-4">
              ${r} an hour under different schedules
            </h3>
            <p>
              The headline {money(b.annual)} assumes 40 hours every week. At 30 hours a week the same
              rate pays {money(partTime30.annual)} a year ({money(partTime30.monthly)} a month); at 20
              hours — a common student or second-job schedule — it pays {money(partTime20.annual)} a
              year. Going the other way, a week with 5 overtime hours at time-and-a-half ({money(r * 1.5)}{" "}
              an hour) grosses {money(overtimeWeekly)} instead of {money(b.weekly)}, and sustained all
              year that pace reaches {money(overtimeWeekly * 52)} before tax.
            </p>
            <h3 className="font-display text-2xl font-bold text-stone-900 pt-4">
              What a raise from ${r} an hour is worth
            </h3>
            <p>
              Every $1 an hour at full-time hours is {money(oneDollarRaise)} a year gross, so moving
              from ${r} to ${r + 1} an hour takes annual pay from {money(b.annual)} to{" "}
              {money(b.annual + oneDollarRaise)}. To cross the next round milestone of{" "}
              {money(nextRound)} a year you would need about ${rateForNextRound.toFixed(2)} an hour at
              40 hours a week — or the same ${r} rate with roughly{" "}
              {Math.max(1, Math.round((nextRound - b.annual) / (r * 1.5 * 52)))} overtime hour
              {Math.round((nextRound - b.annual) / (r * 1.5 * 52)) === 1 ? "" : "s"} a week at
              time-and-a-half. When comparing a wage offer against a salary, compare these annual
              gross figures, then adjust for paid leave and benefits, which hourly roles often lack.
            </p>
          </div>
        </div>
      </section>

      {/* COMPUTED TABLES + PER-RATE GUIDE — page-specific value */}
      <section className="py-16 sm:py-20 bg-white border-t border-stone-100">
        <div className="max-w-3xl mx-auto px-4">
          <SectionHead eyebrow="The numbers" title={`$${r} an hour, worked out in full`} />
          <div className="space-y-8 text-stone-600 leading-relaxed text-left">
            <div>
              <h3 className="font-display text-2xl font-bold text-stone-900 mb-3">
                $${r} an hour at every common schedule
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-stone-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-stone-50 text-left">
                      <th className="px-4 py-3 font-bold text-stone-900">Schedule</th>
                      <th className="px-4 py-3 font-bold text-stone-900">Per week</th>
                      <th className="px-4 py-3 font-bold text-stone-900">Per month</th>
                      <th className="px-4 py-3 font-bold text-stone-900">Per year</th>
                      <th className="px-4 py-3 font-bold text-stone-900">Take-home / month (est.)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scheduleRows.map((row) => (
                      <tr key={row.hours} className="border-t border-stone-100">
                        <td className="px-4 py-3 font-semibold text-stone-900">{row.hours} hrs/week</td>
                        <td className="px-4 py-3">{money(row.weekly)}</td>
                        <td className="px-4 py-3">{money(row.monthly)}</td>
                        <td className="px-4 py-3">{money(row.annual)}</td>
                        <td className="px-4 py-3">{money(row.netMonthly)}</td>
                      </tr>
                    ))}
                    <tr className="border-t border-stone-100 bg-orange-50/60">
                      <td className="px-4 py-3 font-semibold text-stone-900">40 hrs + 5 overtime</td>
                      <td className="px-4 py-3">{money(overtimeRow.weekly)}</td>
                      <td className="px-4 py-3">{money(overtimeRow.monthly)}</td>
                      <td className="px-4 py-3">{money(overtimeRow.annual)}</td>
                      <td className="px-4 py-3">{money(overtimeRow.netMonthly)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-sm text-stone-500">
                Gross figures assume 52 paid weeks. Take-home estimates use 2026 federal tax for a
                single filer plus FICA; state tax is not included. The overtime row prices the extra
                five hours at time-and-a-half ({money(r * 1.5)} an hour).
              </p>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-stone-900 mb-3">
                How $${r} an hour arrives in paychecks
              </h3>
              <div className="overflow-hidden rounded-2xl border border-stone-200">
                {cadenceRows.map(([label, val, note], i) => (
                  <div key={label} className={`flex items-center justify-between gap-4 px-5 py-4 ${i % 2 ? "bg-stone-50" : "bg-white"}`}>
                    <span>
                      <span className="font-semibold text-stone-900">{label}</span>
                      <span className="block text-sm text-stone-500">{note}</span>
                    </span>
                    <span className="font-display text-xl font-bold text-stone-900">{money(val)}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3">
                The annual total is {money(b.annual)} however it is sliced, but cash-flow planning
                differs: biweekly pay at {money(b.biweekly)} leaves two &ldquo;extra&rdquo; paychecks a
                year that monthly budgeting often misses, while twice-monthly pay of{" "}
                {money(b.annual / 24)} lines up neatly with rent and bill dates.
              </p>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-stone-900 mb-3">
                What the next raise from $${r} is worth
              </h3>
              <ul className="list-disc pl-6 space-y-2">
                {raiseRows.map((row) => (
                  <li key={row.delta}>
                    <strong className="text-stone-900">${row.rate} an hour</strong> (+${row.delta}) pays{" "}
                    {money(row.annual)} a year full-time — {money(row.gain)} more than ${r}.
                  </li>
                ))}
              </ul>
              <p className="mt-3">
                To reach round annual targets at 40 hours a week you would need{" "}
                {targetRows.map((t, i) => (
                  <span key={t.target}>
                    {i > 0 ? ", " : ""}${t.rateNeeded.toFixed(2)} an hour for {money(t.target)}
                  </span>
                ))}
                . At the current ${r} rate those targets take{" "}
                {targetRows.map((t, i) => (
                  <span key={t.target}>
                    {i > 0 ? ", " : ""}
                    {t.hoursPerWeek.toFixed(1)} hrs/week for {money(t.target)}
                  </span>
                ))}{" "}
                — which is why hours, overtime and rate have to be negotiated together.
              </p>
            </div>

            {guide && (
              <div>
                <h3 className="font-display text-2xl font-bold text-stone-900 mb-3">{guide.headline}</h3>
                <p>{guide.context}</p>
                <p className="mt-4">
                  <strong className="text-stone-900">The decision that matters:</strong> {guide.decision}
                </p>
                <p className="mt-4">
                  <strong className="text-stone-900">Watch out:</strong> {guide.watchOut}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-white border-t border-stone-100">
        <div className="max-w-3xl mx-auto px-4">
          <SectionHead eyebrow="FAQ" title={`$${r} an hour — questions, answered`} />
          <div className="space-y-3">
            {FAQS.map(([q, a]) => (
              <details key={q} className="rounded-2xl border border-stone-200 bg-stone-50/60 open:bg-white open:shadow-md transition group">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 px-6 py-5 font-bold text-stone-900 [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="shrink-0 w-8 h-8 rounded-full bg-orange-100 text-orange-700 grid place-items-center group-open:rotate-45 transition-transform text-xl leading-none">+</span>
                </summary>
                <p className="px-6 pb-6 text-stone-600 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 bg-white border-t border-stone-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <SectionHead eyebrow="Calculator" title="Convert any other rate" sub="Every wage from $12 to $100 has its own page on the main calculator — or type any number into it." />
          <Link href="/hourly-to-salary-calculator" className={btnPrimary}>
            Open the Hourly to Salary Calculator <Icon name="arrow" className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </>
  );
}
