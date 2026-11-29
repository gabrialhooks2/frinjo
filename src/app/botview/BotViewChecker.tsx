"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AuditResult, CategoryResult, Check } from "@/lib/botview-audit";
import type { OverviewResult } from "@/lib/botview-overview";
import { btnPrimary } from "@/components/ui";

function tone(score: number): { text: string; bar: string } {
  if (score >= 80) return { text: "text-green-600", bar: "bg-green-500" };
  if (score >= 50) return { text: "text-amber-500", bar: "bg-amber-400" };
  return { text: "text-red-500", bar: "bg-red-500" };
}

function ScoreCard({ label, score, big }: { label: string; score: number; big?: boolean }) {
  const t = tone(score);
  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-sm">
      <div className={`font-display font-bold ${t.text} ${big ? "text-6xl" : "text-5xl"}`}>
        {score}
      </div>
      <div className="mt-1 text-[11px] font-bold uppercase tracking-[0.15em] text-stone-500">
        {label} · /100
      </div>
      <div className="mt-3 h-2 rounded-full bg-stone-100 overflow-hidden">
        <div className={`h-full rounded-full ${t.bar}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

function CheckRow({ c }: { c: Check }) {
  const icon = c.status === "pass" ? "✓" : c.status === "warn" ? "!" : "✗";
  const cls =
    c.status === "pass" ? "text-green-600" : c.status === "warn" ? "text-amber-500" : "text-red-500";
  return (
    <div className="flex gap-3 py-3 border-b border-stone-100 last:border-0">
      <div className={`font-bold w-5 flex-none text-center ${cls}`}>{icon}</div>
      <div>
        <span className="font-semibold text-stone-900">{c.name}</span>{" "}
        <span className="text-stone-500 text-sm">— {c.detail}</span>
        {c.status !== "pass" && c.fix ? (
          <div className="text-sm text-orange-800 mt-0.5">Fix: {c.fix}</div>
        ) : null}
      </div>
    </div>
  );
}

function Category({
  title,
  score,
  blurb,
  cat,
}: {
  title: string;
  score: number;
  blurb: string;
  cat: CategoryResult;
}) {
  return (
    <section className="py-12">
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
        {title} — <span className={tone(score).text}>{score}/100</span>
      </h2>
      <p className="mt-2 text-stone-600">{blurb}</p>
      <div className="mt-4 rounded-3xl border border-stone-200 bg-white px-6 py-2">
        {cat.checks.map((c) => (
          <CheckRow key={c.name} c={c} />
        ))}
      </div>
    </section>
  );
}

type Mode = "page" | "overview";

function DistRow({
  label,
  count,
  total,
  bar,
}: {
  label: string;
  count: number;
  total: number;
  bar: string;
}) {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="w-36 flex-none text-sm font-medium text-stone-700">{label}</div>
      <div className="h-2.5 flex-1 rounded-full bg-stone-100 overflow-hidden">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="w-14 flex-none text-right text-sm font-semibold text-stone-900">
        {count} <span className="font-normal text-stone-400">({pct}%)</span>
      </div>
    </div>
  );
}

function HealthDonut({ score }: { score: number }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const color = score >= 90 ? "#16a34a" : score >= 50 ? "#f59e0b" : "#dc2626";
  return (
    <div className="relative h-36 w-36 flex-none">
      <svg viewBox="0 0 128 128" className="h-36 w-36 -rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#e8ebef" strokeWidth="11" />
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ - (score / 100) * circ}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-bold" style={{ color }}>
          {score}
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-stone-500">
          Health Score
        </span>
      </div>
    </div>
  );
}

function SevBadge({ s }: { s: string }) {
  const cls =
    s === "error"
      ? "bg-red-100 text-red-600"
      : s === "warning"
        ? "bg-amber-100 text-amber-600"
        : "bg-sky-100 text-sky-700";
  const icon = s === "error" ? "✕" : s === "warning" ? "▲" : "i";
  return (
    <span
      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${cls}`}
    >
      {icon}
    </span>
  );
}

function OverviewReport({
  ov,
  onReset,
}: {
  ov: OverviewResult;
  onReset: () => void;
}) {
  const sevLabel = (s: string) => (s === "error" ? "Error" : s === "warning" ? "Warning" : "Notice");
  const sd = ov.statusDistribution;
  const pct = (n: number) => (ov.crawledCount ? Math.round((n / ov.crawledCount) * 100) : 0);
  const statusSegs = [
    { label: "2xx Success", count: sd["2xx"], cls: "bg-green-500" },
    { label: "3xx Redirect (final)", count: sd["3xx"], cls: "bg-sky-500" },
    { label: "4xx Client error", count: sd["4xx"], cls: "bg-amber-400" },
    { label: "5xx Server error", count: sd["5xx"], cls: "bg-red-500" },
    { label: "Fetch failed", count: sd.failed, cls: "bg-stone-400" },
  ];
  return (
    <section className="bg-[#edf0f4] py-10 sm:py-12 border-t border-stone-200">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#0b5cad]">
              Site Overview
            </p>
            <p
              className="font-display text-2xl sm:text-3xl font-bold text-stone-900 mt-1"
              style={{ wordBreak: "break-all" }}
            >
              {ov.domain}
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Crawled {new Date(ov.fetchedAt).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg bg-[#0b5cad] px-4 py-2 text-sm font-semibold text-white hover:bg-[#094e92]"
          >
            Check another site
          </button>
        </div>

        <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center gap-8 md:flex-row">
            <HealthDonut score={ov.healthScore} />
            <div className="w-full flex-1">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-red-50 px-3 py-3 text-center">
                  <div className="font-display text-3xl font-bold text-red-600">{ov.counts.errors}</div>
                  <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-red-500">
                    Errors
                  </div>
                  <div className="text-[11px] text-stone-500">URLs affected</div>
                </div>
                <div className="rounded-xl bg-amber-50 px-3 py-3 text-center">
                  <div className="font-display text-3xl font-bold text-amber-500">
                    {ov.counts.warnings}
                  </div>
                  <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-600">
                    Warnings
                  </div>
                  <div className="text-[11px] text-stone-500">URLs affected</div>
                </div>
                <div className="rounded-xl bg-sky-50 px-3 py-3 text-center">
                  <div className="font-display text-3xl font-bold text-sky-600">{ov.counts.notices}</div>
                  <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-sky-600">
                    Notices
                  </div>
                  <div className="text-[11px] text-stone-500">URLs affected</div>
                </div>
              </div>
              <p className="mt-4 text-sm text-stone-500">
                Sitemap lists {ov.sitemapUrlCount.toLocaleString()} URLs · sampled {ov.sampledCount} ·
                crawled {ov.crawledCount} · {ov.blockedCount} blocked by robots.txt (not fetched)
                {ov.skippedCount > 0 ? ` · ${ov.skippedCount} not reached before the time limit` : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h3 className="font-display text-lg font-bold text-stone-900">Crawled pages by status</h3>
            <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-stone-100">
              {statusSegs.map((s) =>
                s.count > 0 ? (
                  <div key={s.label} className={s.cls} style={{ width: `${pct(s.count)}%` }} />
                ) : null,
              )}
            </div>
            <div className="mt-3">
              {statusSegs.map((s) => (
                <div key={s.label} className="flex items-center gap-2 py-1 text-sm">
                  <span className={`h-2.5 w-2.5 flex-none rounded-sm ${s.cls}`} />
                  <span className="flex-1 text-stone-700">{s.label}</span>
                  <span className="font-semibold text-stone-900">{s.count}</span>
                  <span className="w-10 text-right text-stone-400">{pct(s.count)}%</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h3 className="font-display text-lg font-bold text-stone-900">
              Performance — time to first byte
            </h3>
            <div className="mt-2">
              <DistRow label="Fast · < 200 ms" count={ov.ttfbDistribution.fast} total={ov.crawledCount} bar="bg-green-500" />
              <DistRow label="Medium · 200–300 ms" count={ov.ttfbDistribution.medium} total={ov.crawledCount} bar="bg-lime-500" />
              <DistRow label="Slow · 300–500 ms" count={ov.ttfbDistribution.slow} total={ov.crawledCount} bar="bg-amber-400" />
              <DistRow label="Too slow · > 500 ms" count={ov.ttfbDistribution.tooSlow} total={ov.crawledCount} bar="bg-red-500" />
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h3 className="font-display text-lg font-bold text-stone-900">Top issues</h3>
          <p className="mt-1 text-sm text-stone-500">
            Every problem found in the crawl, grouped — the number is how many crawled URLs it
            affects.
          </p>
          {ov.topIssues.length === 0 ? (
            <p className="mt-4 font-semibold text-green-600">
              No issues found — every crawled page passed every check.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#f7f9fb] text-left">
                    <th className="px-5 py-3 font-bold text-stone-900">Issue</th>
                    <th className="px-5 py-3 font-bold text-stone-900">Type</th>
                    <th className="px-5 py-3 font-bold text-stone-900 text-right">URLs affected</th>
                  </tr>
                </thead>
                <tbody>
                  {ov.topIssues.map((i) => (
                    <tr key={i.name} className="border-t border-stone-100 hover:bg-[#f7f9fb]">
                      <td className="px-5 py-2.5 font-medium text-stone-800">
                        <span className="mr-2 inline-flex align-middle">
                          <SevBadge s={i.severity} />
                        </span>
                        {i.name}
                      </td>
                      <td className="px-5 py-2.5 font-semibold text-stone-600">
                        {sevLabel(i.severity)}
                      </td>
                      <td className="px-5 py-2.5">
                        <div className="flex items-center justify-end gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-stone-100">
                            <div
                              className={`h-full rounded-full ${
                                i.severity === "error"
                                  ? "bg-red-500"
                                  : i.severity === "warning"
                                    ? "bg-amber-400"
                                    : "bg-sky-500"
                              }`}
                              style={{ width: `${pct(i.urls)}%` }}
                            />
                          </div>
                          <span className="font-semibold text-stone-900">{i.urls}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {ov.errorPages.length > 0 && (
          <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h3 className="font-display text-lg font-bold text-stone-900">Pages with errors</h3>
            <p className="mt-1 text-sm text-stone-500">
              Fix these first — they are what drags the Health Score down.
            </p>
            <div className="mt-2">
              {ov.errorPages.map((p) => (
                <div key={p.url} className="flex gap-3 py-3 border-b border-stone-100 last:border-0">
                  <div className="font-bold w-5 flex-none text-center text-red-500">✗</div>
                  <div style={{ wordBreak: "break-all" }}>
                    <span className="font-semibold text-stone-900">{p.url}</span>{" "}
                    <span className="text-stone-500 text-sm">
                      — HTTP {p.status === 0 ? "failed" : p.status}: {p.issues.join("; ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 text-sm text-stone-500">
          Health Score = the percentage of crawled URLs with no errors, where an error is a
          non-200 response, a noindex page listed in the sitemap, or a missing title tag. The
          crawl samples up to 150 URLs evenly across the sitemap (a stride sample, so every
          section is represented) rather than the whole site.
        </p>
      </div>
    </section>
  );
}

export default function BotViewChecker({ initialUrl = "" }: { initialUrl?: string }) {
  const [input, setInput] = useState(initialUrl);
  const [mode, setMode] = useState<Mode>("overview");
  const [data, setData] = useState<AuditResult | null>(null);
  const [ovData, setOvData] = useState<OverviewResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkedUrl, setCheckedUrl] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const run = useCallback(
    async (raw: string, runMode?: Mode) => {
      const url = raw.trim();
      if (!url) return;
      const m = runMode ?? mode;
      setLoading(true);
      setError(null);
      setData(null);
      setOvData(null);
      setCheckedUrl(url);
      try {
        if (m === "overview") {
          const res = await fetch(`/api/botview-overview?url=${encodeURIComponent(url)}`);
          const json = (await res.json()) as OverviewResult;
          if (json.error) setError(json.error);
          else setOvData(json);
        } else {
          const res = await fetch(`/api/botview-audit?url=${encodeURIComponent(url)}`);
          const json = (await res.json()) as AuditResult;
          if (json.error) setError(json.error);
          else setData(json);
        }
      } catch {
        setError("Could not run the check — network error. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [mode],
  );

  useEffect(() => {
    if (initialUrl) void run(initialUrl);
  }, [initialUrl, run]);

  function reset() {
    setData(null);
    setOvData(null);
    setError(null);
    setInput("");
    setCheckedUrl("");
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const botEntries = data ? Object.entries(data.aiBots) : [];

  return (
    <>
      {/* FORM (sits in the hero flow) */}
      <section className="bg-orange-50 dot-grid pb-16 sm:pb-20 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex justify-center mb-5">
            <div className="inline-flex rounded-full border border-stone-300 bg-white p-1 shadow-sm">
              {(
                [
                  ["overview", "Site Overview"],
                  ["page", "Single page audit"],
                ] as [Mode, string][]
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    mode === m ? "bg-orange-600 text-white" : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <form
            className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto"
            onSubmit={(e) => {
              e.preventDefault();
              void run(input);
            }}
          >
            <input
              ref={inputRef}
              type="text"
              name="url"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="https://your-website.com"
              required
              autoComplete="url"
              inputMode="url"
              className="flex-1 rounded-full border border-stone-300 bg-white px-6 py-3.5 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
            />
            <button type="submit" disabled={loading} className={`${btnPrimary} justify-center disabled:opacity-60`}>
              {loading
                ? mode === "overview"
                  ? "Crawling…"
                  : "Checking…"
                : mode === "overview"
                  ? "Build overview →"
                  : "Check my site →"}
            </button>
          </form>
          <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-stone-600">
            <span>
              Try:{" "}
              <button
                type="button"
                className="font-semibold text-orange-700"
                onClick={() => {
                  setInput("https://frinjo.me");
                  void run("https://frinjo.me");
                }}
              >
                frinjo.me
              </button>
            </span>
            <span>
              <button
                type="button"
                className="font-semibold text-orange-700"
                onClick={() => {
                  setInput("https://igaf.me");
                  void run("https://igaf.me");
                }}
              >
                igaf.me
              </button>
            </span>
            <span>
              <button
                type="button"
                className="font-semibold text-orange-700"
                onClick={() => {
                  setInput("https://example.com");
                  void run("https://example.com");
                }}
              >
                example.com
              </button>
            </span>
          </div>
        </div>
      </section>

      {/* LOADING */}
      {loading && (
        <section className="py-16 sm:py-24 bg-white">
          <div className="max-w-2xl mx-auto px-4 text-center text-stone-500 text-lg">
            {mode === "overview" ? (
              <>
                🕷️ Building the site overview for{" "}
                <span className="font-semibold text-stone-800">{checkedUrl}</span> — reading the
                sitemap and crawling up to 150 pages. This can take up to a minute…
              </>
            ) : (
              <>
                🔍 Auditing <span className="font-semibold text-stone-800">{checkedUrl}</span> —
                fetching the page, robots.txt, sitemap and llms.txt…
              </>
            )}
          </div>
        </section>
      )}

      {/* ERROR */}
      {!loading && error && (
        <section className="py-16 sm:py-24 bg-white">
          <div className="max-w-2xl mx-auto px-4">
            <div className="rounded-3xl border border-red-200 bg-white p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-stone-900">
                Couldn&apos;t check that URL
              </h2>
              <p className="mt-3 text-stone-600">{error}</p>
              <p className="mt-4">
                <button type="button" onClick={reset} className="font-semibold text-orange-700">
                  ← Check another URL
                </button>
              </p>
            </div>
          </div>
        </section>
      )}

      {/* REPORT */}
      {!loading && data && (
        <>
          <section className="bg-white py-12 sm:py-16 border-t border-stone-100">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.15em] bg-orange-600 text-white rounded-full px-3 py-1 mb-4">
                BotView Report
              </span>
              <p
                className="font-display text-2xl sm:text-4xl font-bold text-stone-900"
                style={{ wordBreak: "break-all" }}
              >
                {data.finalUrl}
              </p>
              <p className="mt-3 text-sm text-stone-500">
                Checked {new Date(data.fetchedAt).toLocaleString()} ·{" "}
                <button type="button" onClick={reset} className="font-semibold text-orange-700">
                  Check another URL
                </button>
              </p>
              <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mt-8 text-left">
                <ScoreCard label="Overall" score={data.scores.overall} big />
                <ScoreCard label="SEO" score={data.scores.seo} />
                <ScoreCard label="AEO" score={data.scores.aeo} />
                <ScoreCard label="GEO · AI visibility" score={data.scores.geo} />
              </div>
            </div>
          </section>

          <div className="max-w-4xl mx-auto px-4 divide-y divide-stone-100">
            <Category
              title="SEO"
              score={data.scores.seo}
              blurb="Technical basics: can search engines crawl, index and rank this page?"
              cat={data.categories.seo}
            />
            <Category
              title="AEO"
              score={data.scores.aeo}
              blurb="Answer readiness: is the content shaped so an engine can quote it as the answer?"
              cat={data.categories.aeo}
            />
            <Category
              title="GEO — AI visibility"
              score={data.scores.geo}
              blurb="The BotView original: can ChatGPT, Claude and Perplexity read and cite this site?"
              cat={data.categories.geo}
            />

            {botEntries.length > 0 && (
              <section className="py-12">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
                  AI crawler access
                </h2>
                <p className="mt-2 text-stone-600">What this site&apos;s robots.txt tells each AI crawler:</p>
                <div className="mt-4 overflow-x-auto rounded-3xl border border-stone-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-stone-50 text-left">
                        <th className="px-5 py-3 font-bold text-stone-900">Crawler</th>
                        <th className="px-5 py-3 font-bold text-stone-900">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {botEntries.map(([bot, verdict]) => (
                        <tr key={bot} className="border-t border-stone-100">
                          <td className="px-5 py-2.5 font-medium text-stone-800">{bot}</td>
                          <td
                            className={`px-5 py-2.5 font-semibold ${
                              verdict === "blocked" ? "text-red-500" : "text-green-600"
                            }`}
                          >
                            {verdict}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {data.schemaTypes.length > 0 && (
                  <p className="mt-4 text-stone-600">
                    Structured data found:{" "}
                    <strong className="text-stone-900">{data.schemaTypes.join(", ")}</strong>
                  </p>
                )}
              </section>
            )}
          </div>
        </>
      )}

      {/* OVERVIEW REPORT */}
      {!loading && ovData && <OverviewReport ov={ovData} onReset={reset} />}
    </>
  );
}
