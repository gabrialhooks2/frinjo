"use client";

import { useEffect, useState } from "react";

type Finding = { severity: "critical" | "warning" | "good"; title: string; detail: string; fix?: string };
type Report = {
  reachable: boolean; scannedUrl: string; host: string; status: number; https: boolean;
  responseMs: number; pageBytes: number;
  chain: { url: string; status: number }[];
  scores: { overall: number; grade: string; security: number; performance: number; seo: number; compliance?: number };
  compliance?: {
    score: number;
    checks: { id: string; name: string; status: "pass" | "partial" | "fail"; points: number; maxPoints: number; evidence: string; fix: string }[];
    privacyUrl: string | null; termsUrl: string | null; note: string;
  };
  links?: {
    totalFound: number; checked: number; internal: number; external: number;
    valid: number; redirect: number; broken: number; blocked: number;
    brokenLinks: { url: string; status: number; internal: boolean }[];
    redirectLinks: { url: string; status: number; internal: boolean }[];
    note: string;
  };
  headers: { name: string; present: boolean; value: string | null; fix: string }[];
  headersPassed: number;
  exposed: { path: string; label: string; category?: string; status: number; exposed: boolean; critical: boolean }[];
  exposedCount: number;
  cookies: { name: string; secure: boolean; httpOnly: boolean; sameSite: string | null }[];
  seo: { title: string | null; metaDesc: string | null; checks: { name: string; ok: boolean; detail: string }[]; robots: boolean; sitemap: boolean; lang: string | null };
  tech: string[]; findings: Finding[]; scannedAt: string;
};
type HistoryRow = { host: string; score: number; grade: string; at: string };

const TABS = ["Overview", "Security", "Performance", "SEO", "Compliance", "Links", "Tech"] as const;

function scoreColor(s: number) {
  return s >= 80 ? "text-green-700" : s >= 60 ? "text-amber-600" : "text-red-600";
}
function barColor(s: number) {
  return s >= 80 ? "bg-green-600" : s >= 60 ? "bg-amber-500" : "bg-red-500";
}
function sevBadge(sev: Finding["severity"]) {
  if (sev === "critical") return "bg-red-100 text-red-800";
  if (sev === "warning") return "bg-amber-100 text-amber-800";
  return "bg-green-100 text-green-800";
}

function Gauge({ score, grade }: { score: number; grade: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg viewBox="0 0 128 128" className="w-36 h-36 -rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#e7e5e4" strokeWidth="12" />
        <circle
          cx="64" cy="64" r={r} fill="none" strokeWidth="12" strokeLinecap="round"
          stroke={score >= 80 ? "#16a34a" : score >= 60 ? "#f59e0b" : "#dc2626"}
          strokeDasharray={c} strokeDashoffset={c - (c * score) / 100}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-display text-4xl font-bold ${scoreColor(score)}`}>{score}</span>
        <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Grade {grade} / 100</span>
      </div>
    </div>
  );
}

export default function SiteAuditor() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [history, setHistory] = useState<HistoryRow[]>([]);

  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem("loophalt-site-auditor-history") || "[]")); } catch {}
  }, []);

  async function scan(target?: string) {
    const q = (target ?? url).trim();
    if (!q) { setError("Enter a website first, e.g. example.com"); return; }
    setLoading(true); setError(null);
    try {
      const r = await fetch(`/api/site-auditor?url=${encodeURIComponent(q)}`);
      const data = await r.json();
      if (!r.ok || data.error) { setError(data.error || "Scan failed. Please try again."); setReport(null); return; }
      setReport(data); setTab("Overview");
      const row: HistoryRow = { host: data.host, score: data.scores.overall, grade: data.scores.grade, at: data.scannedAt };
      setHistory((prev) => {
        const next = [row, ...prev].slice(0, 20);
        try { localStorage.setItem("loophalt-site-auditor-history", JSON.stringify(next)); } catch {}
        return next;
      });
    } catch {
      setError("Scan failed — network error. Please try again.");
    } finally { setLoading(false); }
  }

  const card = "rounded-3xl border border-stone-200 bg-white p-6 shadow-sm";
  const statCard = "rounded-3xl border border-stone-200 bg-white p-5 shadow-sm text-center";

  return (
    <div>
      <form
        onSubmit={(e) => { e.preventDefault(); scan(); }}
        className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto"
      >
        <input
          value={url} onChange={(e) => setUrl(e.target.value)}
          placeholder="yourwebsite.com"
          inputMode="url" autoCapitalize="off" autoCorrect="off"
          className="flex-1 rounded-full border-2 border-stone-300 bg-white px-6 py-3.5 text-stone-900 outline-none focus:border-orange-500"
          aria-label="Website to scan"
        />
        <button
          type="submit" disabled={loading}
          className="rounded-full bg-orange-400 text-orange-950 font-bold px-8 py-3.5 hover:bg-orange-300 transition shadow-lg shadow-orange-400/20 disabled:opacity-60"
        >
          {loading ? "Scanning…" : "Scan site"}
        </button>
      </form>
      <div className="flex flex-wrap justify-center gap-2 mt-4">
        {["frinjo.me", "hukix.dev", "mughalacademy.me", "usaattorneys.company"].map((d) => (
          <button key={d} onClick={() => { setUrl(d); scan(d); }}
            className="rounded-full border border-stone-300 bg-white px-4 py-1.5 text-sm font-semibold text-stone-700 hover:border-orange-500 hover:text-orange-700 transition">
            {d}
          </button>
        ))}
      </div>

      {error && (
        <div className="max-w-2xl mx-auto mt-8 rounded-3xl border border-red-200 bg-red-50 p-6 text-red-800 font-semibold text-center">{error}</div>
      )}
      {loading && <p className="text-center text-stone-500 mt-8">Checking headers, exposed paths, speed, SEO, compliance and links — a few seconds…</p>}

      {report && (
        <div className="mt-10">
          <p className="text-center text-stone-600">
            Report for <span className="font-bold text-stone-900">{report.host}</span> — HTTP {report.status}, {report.https ? "HTTPS on" : "no HTTPS"}, scanned {new Date(report.scannedAt).toLocaleString()}
          </p>

          {/* Ahrefs-style stat cards, Frinjo theme */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className={statCard + " col-span-2"}>
              <Gauge score={report.scores.overall} grade={report.scores.grade} />
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-stone-500">Overall Score</p>
            </div>
            {[
              { label: "Security Score", value: String(report.scores.security), sub: "/ 100", color: scoreColor(report.scores.security) },
              { label: "Compliance Score", value: String(report.scores.compliance ?? report.compliance?.score ?? 0), sub: "/ 100", color: scoreColor(report.scores.compliance ?? report.compliance?.score ?? 0) },
              { label: "Response Time", value: `${report.responseMs}`, sub: "ms", color: report.responseMs <= 800 ? "text-green-700" : report.responseMs <= 2000 ? "text-amber-600" : "text-red-600" },
              { label: "Page Size", value: `${Math.max(1, Math.round(report.pageBytes / 1024))}`, sub: "KB HTML", color: "text-stone-900" },
              { label: "Exposed Paths", value: String(report.exposedCount), sub: "critical", color: report.exposedCount === 0 ? "text-green-700" : "text-red-600" },
              { label: "Headers Passed", value: `${report.headersPassed}/5`, sub: "security", color: scoreColor(report.headersPassed * 20) },
              { label: "Broken Links", value: String(report.links?.broken ?? 0), sub: `of ${report.links?.checked ?? 0} checked`, color: (report.links?.broken ?? 0) === 0 ? "text-green-700" : "text-red-600" },
            ].map((s) => (
              <div key={s.label} className={statCard + " flex flex-col justify-center"}>
                <p className={`font-display text-4xl font-bold ${s.color}`}>{s.value}<span className="text-base text-stone-400 font-semibold"> {s.sub}</span></p>
                <p className="mt-2 text-xs font-bold uppercase tracking-wider text-stone-500">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mt-8 justify-center">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`rounded-full px-5 py-2 font-bold transition ${tab === t ? "bg-orange-950 text-white" : "bg-white border border-stone-300 text-stone-700 hover:border-orange-500"}`}>
                {t}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-4">
            {tab === "Overview" && (
              <>
                <div className={card}>
                  <h3 className="font-display text-xl font-bold text-stone-900 mb-4">Score breakdown</h3>
                  {[
                    { label: "Security", value: report.scores.security },
                    { label: "Performance", value: report.scores.performance },
                    { label: "SEO", value: report.scores.seo },
                    { label: "Compliance", value: report.scores.compliance ?? report.compliance?.score ?? 0 },
                  ].map((b) => (
                    <div key={b.label} className="mb-4 last:mb-0">
                      <div className="flex justify-between font-semibold text-stone-700"><span>{b.label}</span><span className={scoreColor(b.value)}>{b.value}/100</span></div>
                      <div className="h-3 rounded-full bg-stone-100 mt-1 overflow-hidden"><div className={`h-full rounded-full ${barColor(b.value)}`} style={{ width: `${b.value}%` }} /></div>
                    </div>
                  ))}
                  <p className="mt-4 text-sm text-stone-500">Overall = Security 40% + Performance 20% + SEO 20% + Compliance 20%.</p>
                  {report.chain.length > 1 && (
                    <p className="mt-4 text-sm text-stone-500">Redirects: {report.chain.map((c) => `${c.url} (${c.status})`).join(" → ")}</p>
                  )}
                </div>
                <div className={card}>
                  <h3 className="font-display text-xl font-bold text-stone-900 mb-4">Findings — worst first</h3>
                  <ul className="space-y-3">
                    {report.findings.map((f, i) => (
                      <li key={i} className="rounded-2xl border border-stone-200 p-4">
                        <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold uppercase ${sevBadge(f.severity)}`}>{f.severity}</span>
                        <p className="font-bold text-stone-900 mt-2">{f.title}</p>
                        <p className="text-stone-600 text-sm mt-1">{f.detail}</p>
                        {f.fix && <p className="text-sm mt-1"><span className="font-bold text-orange-700">Fix:</span> <span className="text-stone-700">{f.fix}</span></p>}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {tab === "Security" && (
              <>
                <div className={card + " overflow-x-auto"}>
                  <h3 className="font-display text-xl font-bold text-stone-900 mb-4">Security headers</h3>
                  <table className="w-full text-left text-sm min-w-[520px]">
                    <thead><tr className="text-stone-500 border-b border-stone-200"><th className="py-2 pr-4">Header</th><th className="py-2 pr-4">Status</th><th className="py-2">Value / fix</th></tr></thead>
                    <tbody>
                      {report.headers.map((h) => (
                        <tr key={h.name} className="border-b border-stone-100">
                          <td className="py-3 pr-4 font-semibold text-stone-800">{h.name}</td>
                          <td className="py-3 pr-4">{h.present ? <span className="rounded-full bg-green-100 text-green-800 px-3 py-0.5 text-xs font-bold">PASS</span> : <span className="rounded-full bg-red-100 text-red-800 px-3 py-0.5 text-xs font-bold">MISSING</span>}</td>
                          <td className="py-3 text-stone-600 break-all">{h.present ? h.value : h.fix}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className={card + " overflow-x-auto"}>
                  <h3 className="font-display text-xl font-bold text-stone-900 mb-1">Hacker attack surface</h3>
                  <p className="text-sm text-stone-600 mb-4">
                    The {report.exposed.length} paths bots and hackers probe most — .env files, WordPress logins, backdoor
                    scripts, .git, backups, cloud/SSH credentials and admin routes.{" "}
                    {report.exposedCount === 0
                      ? "None of the critical files are reachable: this site gives attackers nothing to grab."
                      : `${report.exposedCount} critical path(s) are open — close them today.`}
                  </p>
                  <table className="w-full text-left text-sm min-w-[520px]">
                    <thead><tr className="text-stone-500 border-b border-stone-200"><th className="py-2 pr-4">Path</th><th className="py-2 pr-4">Category</th><th className="py-2 pr-4">HTTP</th><th className="py-2">Verdict</th></tr></thead>
                    <tbody>
                      {report.exposed.map((e) => (
                        <tr key={e.path} className="border-b border-stone-100">
                          <td className="py-3 pr-4 font-semibold text-stone-800">{e.label} <span className="text-stone-400 font-normal">{e.path}</span></td>
                          <td className="py-3 pr-4 text-stone-500">{e.category ?? "—"}</td>
                          <td className="py-3 pr-4 text-stone-600">{e.status || "—"}</td>
                          <td className="py-3">{e.exposed
                            ? <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${e.critical ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>{e.critical ? "EXPOSED" : "REACHABLE"}</span>
                            : <span className="rounded-full bg-green-100 text-green-800 px-3 py-0.5 text-xs font-bold">SAFE</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="text-xs text-stone-400 mt-3">
                    Probes check status only — file contents are never downloaded or shown. This scan runs from outside
                    your site, so it shows which doors are open; counting actual attack attempts needs your own
                    server logs or analytics.
                  </p>
                </div>
                <div className={card}>
                  <h3 className="font-display text-xl font-bold text-stone-900 mb-4">Cookies</h3>
                  {report.cookies.length === 0 ? <p className="text-stone-600">No cookies set on the homepage response.</p> : (
                    <ul className="space-y-2 text-sm">
                      {report.cookies.map((c, i) => (
                        <li key={i} className="flex flex-wrap gap-2 items-center">
                          <span className="font-bold text-stone-800">{c.name}</span>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${c.secure ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>Secure {c.secure ? "✓" : "✗"}</span>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${c.httpOnly ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>HttpOnly {c.httpOnly ? "✓" : "✗"}</span>
                          <span className="rounded-full bg-stone-100 text-stone-700 px-2 py-0.5 text-xs font-bold">SameSite {c.sameSite ?? "not set"}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}

            {tab === "Performance" && (
              <div className={card}>
                <h3 className="font-display text-xl font-bold text-stone-900 mb-4">Performance</h3>
                <div className="grid sm:grid-cols-3 gap-4 text-center">
                  <div className="rounded-2xl bg-stone-50 p-5"><p className="font-display text-3xl font-bold text-stone-900">{report.responseMs} ms</p><p className="text-xs font-bold uppercase tracking-wider text-stone-500 mt-1">First response</p></div>
                  <div className="rounded-2xl bg-stone-50 p-5"><p className="font-display text-3xl font-bold text-stone-900">{Math.max(1, Math.round(report.pageBytes / 1024))} KB</p><p className="text-xs font-bold uppercase tracking-wider text-stone-500 mt-1">HTML size</p></div>
                  <div className="rounded-2xl bg-stone-50 p-5"><p className={`font-display text-3xl font-bold ${scoreColor(report.scores.performance)}`}>{report.scores.performance}/100</p><p className="text-xs font-bold uppercase tracking-wider text-stone-500 mt-1">Performance score</p></div>
                </div>
                <p className="text-stone-600 text-sm mt-4">Measured from our server to the homepage, including redirects ({report.chain.length - 1} redirect{report.chain.length === 2 ? "" : "s"}). Under 800 ms and under 200 KB HTML is a healthy target.</p>
              </div>
            )}

            {tab === "SEO" && (
              <div className={card + " overflow-x-auto"}>
                <h3 className="font-display text-xl font-bold text-stone-900 mb-4">SEO basics — {report.scores.seo}/100</h3>
                {report.seo.title && <p className="text-stone-700 mb-1"><span className="font-bold">Title:</span> {report.seo.title}</p>}
                {report.seo.metaDesc && <p className="text-stone-600 text-sm mb-4"><span className="font-bold">Description:</span> {report.seo.metaDesc}</p>}
                <table className="w-full text-left text-sm min-w-[480px]">
                  <tbody>
                    {report.seo.checks.map((c) => (
                      <tr key={c.name} className="border-b border-stone-100">
                        <td className="py-3 pr-4 font-semibold text-stone-800">{c.name}</td>
                        <td className="py-3 pr-4">{c.ok ? <span className="rounded-full bg-green-100 text-green-800 px-3 py-0.5 text-xs font-bold">PASS</span> : <span className="rounded-full bg-amber-100 text-amber-800 px-3 py-0.5 text-xs font-bold">FIX</span>}</td>
                        <td className="py-3 text-stone-600 break-all">{c.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "Compliance" && (
              <div className={card}>
                <h3 className="font-display text-xl font-bold text-stone-900 mb-1">
                  Compliance — <span className={scoreColor(report.compliance?.score ?? 0)}>{report.compliance?.score ?? 0}/100</span>
                </h3>
                <p className="text-stone-500 text-sm mb-5">
                  Operator identity, cookie consent, privacy policy, terms and company details.
                  {report.compliance?.note ? ` ${report.compliance.note}` : ""}
                </p>
                {!report.compliance ? (
                  <p className="text-stone-600">Compliance data was not returned for this scan — run the scan again.</p>
                ) : (
                  <ul className="space-y-3">
                    {report.compliance.checks.map((c) => (
                      <li key={c.id} className="rounded-2xl border border-stone-200 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold uppercase ${c.status === "pass" ? "bg-green-100 text-green-800" : c.status === "partial" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"}`}>
                            {c.status}
                          </span>
                          <p className="font-bold text-stone-900">{c.name}</p>
                          <span className="ml-auto font-bold text-stone-500 text-sm">{c.points}/{c.maxPoints} pts</span>
                        </div>
                        <div className="h-2 rounded-full bg-stone-100 mt-3 overflow-hidden">
                          <div className={`h-full rounded-full ${barColor(Math.round((c.points / c.maxPoints) * 100))}`} style={{ width: `${Math.round((c.points / c.maxPoints) * 100)}%` }} />
                        </div>
                        <p className="text-stone-600 text-sm mt-3 break-words">{c.evidence}</p>
                        {c.status !== "pass" && (
                          <p className="text-sm mt-1"><span className="font-bold text-orange-700">Fix:</span> <span className="text-stone-700">{c.fix}</span></p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {report.compliance && (report.compliance.privacyUrl || report.compliance.termsUrl) && (
                  <p className="text-sm text-stone-500 mt-5 break-all">
                    {report.compliance.privacyUrl && <>Privacy policy: <a href={report.compliance.privacyUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-orange-700 hover:underline">{report.compliance.privacyUrl}</a></>}
                    {report.compliance.privacyUrl && report.compliance.termsUrl && " · "}
                    {report.compliance.termsUrl && <>Terms: <a href={report.compliance.termsUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-orange-700 hover:underline">{report.compliance.termsUrl}</a></>}
                  </p>
                )}
              </div>
            )}


            {tab === "Links" && (
              <div className={card}>
                <h3 className="font-display text-xl font-bold text-stone-900 mb-1">
                  Broken links — <span className={(report.links?.broken ?? 0) === 0 ? "text-green-700" : "text-red-600"}>{report.links?.broken ?? 0} broken</span>
                </h3>
                <p className="text-stone-500 text-sm mb-5">
                  {report.links
                    ? `${report.links.checked} of ${report.links.totalFound} homepage links checked (${report.links.internal} internal, ${report.links.external} external). ${report.links.note}`
                    : "Link data was not returned for this scan — run the scan again."}
                </p>
                {report.links && (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center mb-6">
                      {[
                        { label: "Valid", value: report.links.valid, cls: "text-green-700" },
                        { label: "Redirect", value: report.links.redirect, cls: "text-amber-600" },
                        { label: "Broken", value: report.links.broken, cls: "text-red-600" },
                        { label: "Blocked", value: report.links.blocked, cls: "text-stone-500" },
                      ].map((s) => (
                        <div key={s.label} className="rounded-2xl bg-stone-50 p-5">
                          <p className={`font-display text-3xl font-bold ${s.cls}`}>{s.value}</p>
                          <p className="text-xs font-bold uppercase tracking-wider text-stone-500 mt-1">{s.label}</p>
                        </div>
                      ))}
                    </div>
                    {report.links.brokenLinks.length === 0 ? (
                      <p className="text-stone-600">No broken links found among the links checked. 🎉</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm min-w-[520px]">
                          <thead><tr className="text-stone-500 border-b border-stone-200"><th className="py-2 pr-4">Broken link</th><th className="py-2 pr-4">HTTP</th><th className="py-2">Type</th></tr></thead>
                          <tbody>
                            {report.links.brokenLinks.map((b) => (
                              <tr key={b.url} className="border-b border-stone-100">
                                <td className="py-3 pr-4 text-stone-800 break-all">{b.url}</td>
                                <td className="py-3 pr-4"><span className="rounded-full bg-red-100 text-red-800 px-3 py-0.5 text-xs font-bold">{b.status || "no response"}</span></td>
                                <td className="py-3 text-stone-600">{b.internal ? "Internal" : "External"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {report.links.redirectLinks.length > 0 && (
                      <div className="mt-6">
                        <h4 className="font-bold text-stone-900 mb-2">Redirecting links (update these to the final URL)</h4>
                        <ul className="space-y-1 text-sm text-stone-600">
                          {report.links.redirectLinks.map((r) => (
                            <li key={r.url} className="break-all"><span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-xs font-bold mr-2">{r.status}</span>{r.url}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {tab === "Tech" && (
              <div className={card}>
                <h3 className="font-display text-xl font-bold text-stone-900 mb-4">Detected tech stack</h3>
                {report.tech.length === 0 ? <p className="text-stone-600">No known platform fingerprints found in headers or homepage HTML.</p> : (
                  <div className="flex flex-wrap gap-2">
                    {report.tech.map((t) => <span key={t} className="rounded-full bg-orange-100 text-orange-900 px-4 py-1.5 font-bold text-sm">{t}</span>)}
                  </div>
                )}
                <p className="text-stone-500 text-sm mt-4">Final URL: {report.scannedUrl}{report.seo.lang ? ` · Page language: ${report.seo.lang}` : ""}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className={card + " mt-10 overflow-x-auto"}>
          <h3 className="font-display text-xl font-bold text-stone-900 mb-4">Your recent scans</h3>
          <table className="w-full text-left text-sm min-w-[420px]">
            <thead><tr className="text-stone-500 border-b border-stone-200"><th className="py-2 pr-4">Site</th><th className="py-2 pr-4">Score</th><th className="py-2">When</th></tr></thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={i} className="border-b border-stone-100">
                  <td className="py-2.5 pr-4 font-semibold text-stone-800">{h.host}</td>
                  <td className={`py-2.5 pr-4 font-bold ${scoreColor(h.score)}`}>{h.score} ({h.grade})</td>
                  <td className="py-2.5 text-stone-500">{new Date(h.at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
