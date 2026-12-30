"use client";

import { useEffect, useMemo, useState } from "react";

type Issue = { id: string; name: string; sev: string; cat: string; fix: string; pages: string[] };
type PageSum = { url: string; status: number; ms: number; bytes: number; title: string; words: number; score: number; failed: string[]; internalLinks: number; externalLinks: number; images: number; imagesNoAlt: number; schemaTypes: string[]; indexable: boolean };
type Report = any;
type Deep = any;

const sevColor: Record<string, string> = { error: "#dc2626", warning: "#d97706", notice: "#2563eb" };
const scoreColor = (s: number) => (s >= 80 ? "#059669" : s >= 55 ? "#d97706" : "#dc2626");

function Gauge({ value, label, sub }: { value: number; label: string; sub?: string }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
      <svg viewBox="0 0 128 128" className="mx-auto h-32 w-32">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#e2e8f0" strokeWidth="12" />
        <circle cx="64" cy="64" r={r} fill="none" stroke={scoreColor(value)} strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * Math.max(0, Math.min(100, value))) / 100} transform="rotate(-90 64 64)" />
        <text x="64" y="66" textAnchor="middle" fontSize="34" fontWeight="800" fill="#0f172a">{value}</text>
        <text x="64" y="86" textAnchor="middle" fontSize="10" fill="#64748b">out of 100</text>
      </svg>
      <div className="mt-1 font-bold tracking-wide text-slate-900">{label}</div>
      {sub && <div className="text-sm text-slate-500">{sub}</div>}
    </div>
  );
}

function Bar({ value, color }: { value: number; color: string }) {
  return <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} /></div>;
}

export default function SiteAuditor() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<Report>(null);
  const [tab, setTab] = useState("overview");
  const [deepUrl, setDeepUrl] = useState("");
  const [deep, setDeep] = useState<Deep>(null);
  const [deepLoading, setDeepLoading] = useState(false);
  const [section, setSection] = useState("Overview");
  const [query, setQuery] = useState("");
  const [snippetTitle, setSnippetTitle] = useState("");
  const [snippetDesc, setSnippetDesc] = useState("");
  const [gsc, setGsc] = useState<any>({ configured: null, connected: false });
  const [gscProps, setGscProps] = useState<any[]>([]);
  const [gscProperty, setGscProperty] = useState("");
  const [gscData, setGscData] = useState<any>(null);
  const [gscMsg, setGscMsg] = useState("");
  // Imported GSC sites (Ahrefs-style). Saved in this browser only — the
  // auditor has no user accounts, so the list lives in localStorage.
  // Disconnecting Google keeps the list, but summaries and GSC data need
  // a reconnect. The token itself stays in the encrypted httpOnly cookie.
  const [imported, setImported] = useState<any[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [summaries, setSummaries] = useState<Record<string, any>>({});

  useEffect(() => {
    try { setImported(JSON.parse(localStorage.getItem("gsc_imported_sites") || "[]")); } catch {}
  }, []);
  function saveImported(list: any[]) {
    setImported(list);
    try { localStorage.setItem("gsc_imported_sites", JSON.stringify(list)); } catch {}
  }
  function importSites(siteUrls: string[]) {
    const known = new Set(imported.map((s: any) => s.siteUrl));
    const fresh = siteUrls.filter((u) => !known.has(u)).map((siteUrl) => {
      const p = gscProps.find((x: any) => x.siteUrl === siteUrl);
      return { siteUrl, permission: p?.permission || "", addedAt: new Date().toISOString(), lastScore: null, lastAuditAt: null };
    });
    if (fresh.length) saveImported([...imported, ...fresh]);
    setSelected([]);
    setGscMsg(fresh.length ? `Imported ${fresh.length} site${fresh.length > 1 ? "s" : ""}.` : "Those sites are already imported.");
  }
  function removeImported(siteUrl: string) {
    saveImported(imported.filter((s: any) => s.siteUrl !== siteUrl));
  }
  const siteUrlToAuditUrl = (siteUrl: string) =>
    siteUrl.startsWith("sc-domain:") ? `https://${siteUrl.slice("sc-domain:".length)}` : siteUrl;

  // 28-day summary per imported site, when connected.
  useEffect(() => {
    if (!gsc.connected || !imported.length) return;
    imported.forEach((s: any) => {
      if (summaries[s.siteUrl]) return;
      fetch(`/api/site-auditor/gsc?action=summary&property=${encodeURIComponent(s.siteUrl)}`)
        .then((r) => r.json())
        .then((d) => { if (d.totals) setSummaries((prev) => ({ ...prev, [s.siteUrl]: d.totals })); })
        .catch(() => {});
    });
  }, [gsc.connected, imported]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("gsc");
    if (q === "connected") setGscMsg("Google Search Console connected. Choose your property below.");
    else if (q === "denied") setGscMsg("Google connection was cancelled.");
    else if (q === "error") setGscMsg("Google connection failed. The Search Console API and redirect URI may still need setup in Google Cloud Console.");
    fetch("/api/site-auditor/gsc?action=status").then((r) => r.json()).then(setGsc).catch(() => {});
  }, []);

  useEffect(() => {
    if (!gsc.connected) return;
    fetch("/api/site-auditor/gsc?action=properties").then((r) => r.json()).then((d) => {
      if (d.properties) {
        setGscProps(d.properties);
        const host = report?.host || "";
        const match = d.properties.find((x: any) => x.siteUrl.includes(host));
        if (match) setGscProperty(match.siteUrl);
      } else if (d.error) setGscMsg(d.error);
    }).catch(() => setGscMsg("Could not load Search Console properties."));
  }, [gsc.connected, report?.host]);

  async function loadGscData(property: string) {
    setGscProperty(property); setGscData(null); setGscMsg("");
    if (!property) return;
    const r = await fetch(`/api/site-auditor/gsc?action=data&property=${encodeURIComponent(property)}`);
    const d = await r.json();
    if (d.error) setGscMsg(d.error); else setGscData(d);
  }

  async function disconnectGsc() {
    await fetch("/api/site-auditor/gsc?action=disconnect");
    setGsc({ ...gsc, connected: false }); setGscProps([]); setGscData(null); setGscProperty("");
    setGscMsg("Disconnected from Google Search Console. Your imported sites list stays saved in this browser; reconnect to see their Search Console data again.");
  }

  async function scan(e?: React.FormEvent, targetUrl?: string, property?: string) {
    e?.preventDefault();
    const target = (targetUrl || url).trim();
    if (!target) return;
    if (targetUrl) setUrl(targetUrl);
    setLoading(true); setError(""); setReport(null); setDeep(null); setTab("overview");
    try {
      const r = await fetch(`/api/site-auditor?url=${encodeURIComponent(target)}`);
      const data = await r.json();
      if (!r.ok || data.error) setError(data.error || "Scan failed. Please try again.");
      else {
        setReport(data); setDeepUrl(data.scannedUrl);
        // Remember the score on the imported site, if this was one.
        const host = data.host || "";
        if (imported.some((s: any) => s.siteUrl.includes(host))) {
          saveImported(imported.map((s: any) => s.siteUrl.includes(host)
            ? { ...s, lastScore: data.health, lastAuditAt: new Date().toISOString() } : s));
        }
        if (property) loadGscData(property);
      }
    } catch { setError("Scan failed — network error. Please try again."); }
    setLoading(false);
  }

  async function runDeep(pageUrl?: string) {
    const target = pageUrl || deepUrl;
    if (!target) return;
    setDeepLoading(true); setError("");
    try {
      const r = await fetch(`/api/site-auditor?mode=deep&url=${encodeURIComponent(target)}`);
      const data = await r.json();
      if (!r.ok || data.error) setError(data.error || "Deep-dive failed.");
      else { setDeep(data); setSnippetTitle(data.page.title || ""); setSnippetDesc(data.page.desc || ""); setSection("Overview"); }
    } catch { setError("Deep-dive failed — network error."); }
    setDeepLoading(false);
  }

  const tabs = report ? [
    ["overview", "OVERVIEW", ""], ["deep", "PAGE DEEP-DIVE", "DETAIL"],
    ["issues", "ISSUES", report.issues.length], ["pages", "PAGES", report.crawled.total],
    ["links", "LINKS", report.links.total], ["images", "IMAGES", report.images.total],
  ] : [];

  const filtered = (list: any[], keys: string[]) => !query ? list : list.filter((x) => keys.some((k) => String(x[k] ?? "").toLowerCase().includes(query.toLowerCase())));

  return (
    <div className="mx-auto max-w-6xl">
      <form onSubmit={scan} className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Enter a website, e.g. example.com"
          className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-600" />
        <button disabled={loading} className="rounded-xl bg-blue-600 px-8 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-60">
          {loading ? "Crawling site…" : "Scan Site"}
        </button>
      </form>
      {loading && <p className="mt-3 text-center text-sm text-slate-500">Crawling up to 1,000 pages and running {report?.checksRun || 80}+ checks per page — this can take up to a minute.</p>}
      {error && <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>}
      <GscPanel gsc={gsc} props={gscProps} property={gscProperty} data={gscData} msg={gscMsg}
        onProperty={loadGscData} onDisconnect={disconnectGsc} report={report}
        imported={imported} selected={selected} setSelected={setSelected} summaries={summaries}
        onImport={importSites} onRemove={removeImported}
        onAudit={(s: any) => scan(undefined, siteUrlToAuditUrl(s.siteUrl), s.siteUrl)} loading={loading} />

      {report && (
        <div className="mt-6">
          <div className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            {tabs.map(([id, label, badge]: any) => (
              <button key={id} onClick={() => { setTab(id); setQuery(""); if (id === "deep" && !deep && !deepLoading) runDeep(report.scannedUrl); }}
                className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold tracking-wide ${tab === id ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:text-slate-900"}`}>
                {label} {badge !== "" && <span className="ml-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">{badge}</span>}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-500">Live scan of <span className="font-semibold text-blue-700">{report.scannedUrl}</span> · {report.crawled.total} pages crawled (crawls up to 1,000 pages per scan{report.crawlComplete === false ? " — time limit reached, partial crawl" : ""}) · {report.checksRun} site checks per page · {new Date(report.scannedAt).toLocaleString()}</p>

          {tab === "overview" && <Overview report={report} gscData={gscData} goDeep={() => { setTab("deep"); if (!deep) runDeep(report.scannedUrl); }} setTab={setTab} />}
          {tab === "deep" && (
            <DeepDive report={report} deep={deep} deepUrl={deepUrl} setDeepUrl={setDeepUrl} runDeep={runDeep} loading={deepLoading}
              section={section} setSection={setSection} snippetTitle={snippetTitle} setSnippetTitle={setSnippetTitle}
              snippetDesc={snippetDesc} setSnippetDesc={setSnippetDesc} />
          )}
          {tab === "issues" && (
            <Panel title={`Issues (${report.issues.length} types)`} search={query} setSearch={setQuery}>
              {filtered(report.issues, ["name", "cat"]).map((i: Issue) => (
                <div key={i.id} className="border-b border-slate-100 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ background: sevColor[i.sev] }}>{i.sev.toUpperCase()}</span>
                    <span className="font-semibold text-slate-900">{i.name}</span>
                    <span className="text-sm text-slate-500">{i.cat} · {i.pages.length} page{i.pages.length > 1 ? "s" : ""}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{i.fix}</p>
                  <p className="mt-1 truncate text-xs text-slate-400">{i.pages.slice(0, 3).join("  ·  ")}{i.pages.length > 3 ? `  +${i.pages.length - 3} more` : ""}</p>
                </div>
              ))}
            </Panel>
          )}
          {tab === "pages" && (
            <Panel title={`Crawled Pages (${report.crawled.total})`} search={query} setSearch={setQuery}>
              <Table head={["Page", "Status", "Score", "Words", "Links", "Images", "Issues", ...(gscData ? ["GSC clicks (28d)", "GSC impressions"] : [])]}
                rows={filtered(report.pages, ["url", "title"]).map((p: PageSum) => {
                  const g = gscData?.topPages?.find((x: any) => x.page.replace(/\/$/, "") === p.url.replace(/\/$/, ""));
                  return [
                  <span key="u"><span className="block max-w-md truncate font-medium text-blue-700">{p.url}</span><span className="block max-w-md truncate text-xs text-slate-400">{p.title || "No title"}</span></span>,
                  p.status, <b key="s" style={{ color: scoreColor(p.score) }}>{p.score}</b>, p.words,
                  `${p.internalLinks} in / ${p.externalLinks} out`, p.images, p.failed.length,
                  ...(gscData ? [g ? g.clicks.toLocaleString() : "—", g ? g.impressions.toLocaleString() : "—"] : []),
                  ];
                })} />
              {report.brokenPages.length > 0 && <p className="mt-3 text-sm text-red-700">Broken: {report.brokenPages.map((b: any) => `${b.url} (${b.status || "no response"})`).join("; ")}</p>}
            </Panel>
          )}
          {tab === "links" && (
            <Panel title={`Links (${report.links.total} unique · ${report.links.internal} internal · ${report.links.external} external · ${report.links.broken} broken)`} search={query} setSearch={setQuery}>
              <Table head={["Link", "Type", "Anchor", "Sources", "Status"]}
                rows={filtered(report.links.list, ["href", "text"]).slice(0, 200).map((l: any) => [
                  <span key="h" className="block max-w-md truncate text-blue-700">{l.href}</span>,
                  l.internal ? "Internal" : "External", <span key="a" className="block max-w-[180px] truncate">{l.text || "—"}</span>,
                  l.sources, l.status === null ? "not checked" : l.status,
                ])} />
            </Panel>
          )}
          {tab === "images" && (
            <Panel title={`Images (${report.images.total} unique · ${report.images.noAlt} missing alt)`} search={query} setSearch={setQuery}>
              <Table head={["Image", "Alt text", "Format", "Lazy", "Size", "Status"]}
                rows={filtered(report.images.list, ["src", "alt"]).slice(0, 200).map((i: any) => [
                  <span key="s" className="block max-w-md truncate text-blue-700">{i.src}</span>,
                  i.alt?.trim() ? <span key="a" className="block max-w-[200px] truncate">{i.alt}</span> : <span key="a" className="font-semibold text-red-600">Missing</span>,
                  i.format, i.lazy ? "Yes" : "No", i.bytes ? `${Math.round(i.bytes / 1024)} KB` : "—", i.status ?? "not checked",
                ])} />
            </Panel>
          )}
        </div>
      )}
    </div>
  );
}

function Panel({ title, children, search, setSearch }: any) {
  return (
    <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        {setSearch && <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-blue-600" />}
      </div>
      {children}
    </div>
  );
}

function Table({ head, rows }: { head: string[]; rows: any[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b border-slate-200 text-slate-500">{head.map((h) => <th key={h} className="py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-slate-100 text-slate-700">{r.map((c, j) => <td key={j} className="py-2 pr-4 align-top">{c}</td>)}</tr>)}</tbody>
      </table>
      {rows.length === 0 && <p className="py-4 text-slate-500">Nothing matches.</p>}
    </div>
  );
}

function Overview({ report, gscData, goDeep, setTab }: any) {
  const home = report.pages[0];
  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Page Deep-Dive</h2>
        <p className="mt-1 text-sm text-slate-600">Detailed on-page audit of any crawled page: AEO/GEO readiness, snippet editor, schema, headings, keyword density, redirects, tech detector, domain/DNS, performance, link finder and the internal link graph.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700">Homepage score {home?.score ?? "—"}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">{report.checksRun} site checks</span>
          <button onClick={goDeep} className="rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white hover:bg-blue-700">OPEN PAGE DEEP-DIVE</button>
        </div>
      </div>

      <TrafficValue report={report} gscData={gscData} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-900">Site Health</h3>
          <div className="mt-2 flex items-end gap-2"><span className="text-5xl font-extrabold" style={{ color: scoreColor(report.health) }}>{report.health}%</span>
            <span className="pb-1.5 text-sm text-slate-500">{report.health >= 80 ? "Good shape" : report.health >= 55 ? "Needs work — start with Fix first below" : "Poor — fix errors first"}</span></div>
          <div className="mt-3"><Bar value={report.health} color={scoreColor(report.health)} /></div>
          <div className="mt-4 space-y-2 text-sm">
            {[["Errors", report.errors, sevColor.error], ["Warnings", report.warnings, sevColor.warning], ["Notices", report.notices, sevColor.notice]].map(([label, n, color]: any) => (
              <div key={label} className="flex items-center gap-3"><span className="w-20 text-slate-600">{label}</span>
                <div className="flex-1"><Bar value={Math.min(100, (n / Math.max(1, report.errors + report.warnings + report.notices)) * 100)} color={color} /></div>
                <b className="w-14 text-right text-slate-900">{n.toLocaleString()}</b></div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-400">{report.totalPassed.toLocaleString()} of {report.totalApplicable.toLocaleString()} applicable checks passed across {report.pages.length} pages.</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-900">Crawled Pages</h3>
          <div className="mt-2 text-5xl font-extrabold text-slate-900">{report.crawled.total}</div>
          <div className="mt-4 space-y-1.5 text-sm text-slate-600">
            <p>● Healthy (no errors): <b className="text-slate-900">{report.crawled.healthy}</b></p>
            <p>● Broken: <b className="text-slate-900">{report.crawled.broken}</b></p>
            <p>● Have issues: <b className="text-slate-900">{report.crawled.haveIssues}</b></p>
            <p>● Redirects: <b className="text-slate-900">{report.crawled.redirects}</b></p>
            <p>● Blocked: <b className="text-slate-900">{report.crawled.blocked}</b></p>
          </div>
          <p className="mt-3 text-xs text-slate-400">robots.txt {report.site.robots ? "✓" : "✗"} · sitemap.xml {report.site.sitemap ? `✓ (${report.site.sitemapUrls} URLs)` : "✗"} · llms.txt {report.site.llmsTxt ? "✓" : "✗"} · duplicate titles {report.site.duplicateTitles} · duplicate descriptions {report.site.duplicateDescriptions}</p>
          {report.site.exposedCount > 0 && <p className="mt-2 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">⚠ Sensitive paths publicly reachable: {report.site.exposed.filter((e: any) => e.exposed).map((e: any) => e.path).join(", ")} — block these immediately.</p>}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-bold text-slate-900">Fix first</h3>
        <div className="mt-2 space-y-2">
          {report.issues.slice(0, 5).map((i: Issue) => (
            <button key={i.id} onClick={() => setTab("issues")} className="flex w-full items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-left hover:bg-blue-50">
              <span className="rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ background: sevColor[i.sev] }}>{i.sev.toUpperCase()}</span>
              <span className="flex-1 font-medium text-slate-800">{i.name}</span>
              <span className="text-sm text-slate-500">{i.pages.length} pages</span>
            </button>
          ))}
          {report.issues.length === 0 && <p className="text-slate-600">No issues found in the crawled pages. Excellent.</p>}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-bold text-slate-900">Thematic Reports</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {report.thematic.map((t: any) => (
            <div key={t.name} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-baseline justify-between"><h4 className="font-bold text-slate-900">{t.name}</h4>
                <span className="text-2xl font-extrabold" style={{ color: scoreColor(t.score) }}>{t.score}%</span></div>
              <div className="mt-2"><Bar value={t.score} color={scoreColor(t.score)} /></div>
              <p className="mt-2 text-xs text-slate-400">{t.passed}/{t.applicable} checks passed</p>
              <button onClick={() => setTab("issues")} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">VIEW DETAILS</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const SECTIONS = ["Overview", "Audit", "On-Page SEO", "Technical SEO", "Page Analysis", "Performance", "Mobile", "Technical Checks", "Social", "Snippet", "Content Quality"];

function DeepDive({ report, deep, deepUrl, setDeepUrl, runDeep, loading, section, setSection, snippetTitle, setSnippetTitle, snippetDesc, setSnippetDesc }: any) {
  return (
    <div className="mt-4">
      <p className="text-sm leading-relaxed text-slate-600">
        This is the detailed on-page audit — showing your homepage (or the page you entered) by default. Pick any crawled page below for the same detail on that page.
        Inside: AEO/GEO readiness, snippet editor, schema, headings, keyword density, redirects, tech detector, domain/DNS, performance, link finder and the internal link graph.
        It runs separately from the site checks and does not change the site score. A few things a browser would measure exactly (rendered mobile layout, JavaScript-rendered content,
        browser-measured speed) are labelled as estimates or not measured, never guessed.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="font-medium text-slate-700">Deep-dive page:</label>
        <select value={deepUrl} onChange={(e) => setDeepUrl(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900">
          {report.pages.map((p: PageSum) => <option key={p.url} value={p.url}>{p.url}</option>)}
        </select>
        <button onClick={() => runDeep()} disabled={loading} className="rounded-xl bg-blue-600 px-6 py-2.5 font-bold text-white hover:bg-blue-700 disabled:opacity-60">
          {loading ? "Analyzing…" : "DEEP-DIVE THIS PAGE"}
        </button>
      </div>
      {deep && <p className="mt-2 text-sm font-medium text-slate-600">Deep-dive ready for {deep.url}</p>}
      {deep && <p className="mt-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">{deep.resourceCapNote}</p>}

      {deep && (
        <div className="mt-4 flex flex-col gap-4 lg:flex-row">
          <aside className="shrink-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm lg:w-60">
            <div className="font-bold text-slate-900">Loophalt Site Auditor</div>
            <span className="mt-1 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">FREE TOOL</span>
            <div className="mt-2 text-xs font-bold tracking-widest text-slate-400">PAGE DEEP-DIVE</div>
            <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
              {SECTIONS.map((s) => (
                <button key={s} onClick={() => setSection(s)}
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-bold tracking-wide ${section === s ? "border-l-4 border-blue-600 bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"}`}>
                  {s.toUpperCase()}
                </button>
              ))}
            </nav>
          </aside>
          <div className="min-w-0 flex-1">
            <a href={deep.url} target="_blank" rel="noopener noreferrer" className="break-all font-bold text-blue-700 underline">{deep.url}</a>
            <SectionBody deep={deep} report={report} section={section}
              snippetTitle={snippetTitle} setSnippetTitle={setSnippetTitle} snippetDesc={snippetDesc} setSnippetDesc={setSnippetDesc} />
          </div>
        </div>
      )}
    </div>
  );
}

function Card({ title, children }: any) {
  return <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="mb-3 font-bold text-slate-900">{title}</h3>{children}</div>;
}
function Rows({ rows }: { rows: [string, any][] }) {
  return <div className="space-y-1.5 text-sm">{rows.map(([k, v]) => <p key={k} className="flex gap-2"><span className="w-44 shrink-0 text-slate-500">{k}</span><span className="min-w-0 break-words font-medium text-slate-800">{v}</span></p>)}</div>;
}

function SectionBody({ deep, report, section, snippetTitle, setSnippetTitle, snippetDesc, setSnippetDesc }: any) {
  const [showIndex, setShowIndex] = useState(false);
  const graph = useMemo(() => report.graph as { url: string; out: string[] }[], [report]);
  if (section === "Overview") {
    const idxPass = deep.indexability.filter((i: any) => i.ok).length;
    return (
      <div>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <Gauge value={deep.scores.seo} label="SEO" sub="On-Page and Technical" />
          <Gauge value={deep.scores.aeo} label="AEO" sub="Answer engines (readiness)" />
          <Gauge value={deep.scores.geo} label="GEO" sub="Generative engines (readiness)" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[["Passed", deep.counts.passed], ["Warnings", deep.counts.warnings], ["Errors", deep.counts.errors], ["Info", deep.counts.info]].map(([label, n]: any) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm">
              <div className="text-3xl font-extrabold text-slate-900">{n}</div><div className="text-sm text-slate-500">{label}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <span className="text-5xl font-extrabold" style={{ color: scoreColor((idxPass / 12) * 100) }}>{idxPass}<span className="text-xl text-slate-400">/12</span></span>
            <div><div className="font-bold text-slate-900">{idxPass === 12 ? "Every indexability check passes" : `${12 - idxPass} indexability check${12 - idxPass > 1 ? "s" : ""} failing`}</div>
              <div className="text-sm text-slate-500">{idxPass >= 10 ? "This page can be indexed" : "This page may not be indexed"}</div></div>
          </div>
          <div className="mt-3 flex gap-1">{deep.indexability.map((i: any, x: number) => <div key={x} className="h-2 flex-1 rounded-full" style={{ background: i.ok ? "#059669" : "#dc2626" }} />)}</div>
          <button onClick={() => setShowIndex(!showIndex)} className="mt-3 font-semibold text-slate-800">▶ Show 12 indexability checks</button>
          {showIndex && <div className="mt-2 space-y-1 text-sm">{deep.indexability.map((i: any) => <p key={i.name}>{i.ok ? "✅" : "❌"} {i.name}</p>)}</div>}
        </div>
        <Card title="Page">
          <Rows rows={[["Title", deep.page.title || "—"], ["Meta description", deep.page.desc || "—"], ["Canonical", deep.page.canonical || "—"],
            ["Words", deep.page.words], ["Response", `${deep.ms} ms · HTTP ${deep.status}`], ["HTML size", `${Math.round(deep.bytes / 1024)} KB`]]} />
        </Card>
      </div>
    );
  }
  if (section === "Audit") return (
    <Card title={`Deep-dive checks (${deep.checksRun} run)`}>
      <div className="space-y-1.5 text-sm">
        {deep.checks.map((c: any) => (
          <p key={c.id} className="flex flex-wrap items-center gap-2 border-b border-slate-50 py-1.5">
            <span>{c.state === "pass" ? "✅" : c.state === "na" ? "➖" : c.sev === "error" ? "🛑" : c.sev === "warning" ? "⚠️" : "ℹ️"}</span>
            <span className="font-medium text-slate-800">{c.name}</span>
            <span className="text-xs text-slate-400">{c.cat}{c.state === "na" ? " · not applicable" : ""}</span>
            {c.state === "fail" && <span className="w-full text-slate-500">{c.fix}</span>}
          </p>
        ))}
      </div>
    </Card>
  );
  if (section === "On-Page SEO") return (
    <div>
      <Card title="Title & meta"><Rows rows={[["Title", `${deep.page.title || "—"} (${deep.page.title.length} chars)`], ["Description", `${deep.page.desc || "—"} (${deep.page.desc.length} chars)`], ["H1", deep.page.headings.filter((h: any) => h.level === 1).map((h: any) => h.text).join(" | ") || "—"]]} /></Card>
      <Card title="Headings outline">
        {deep.page.headings.length ? deep.page.headings.map((h: any, i: number) => <p key={i} className="py-0.5 text-sm" style={{ paddingLeft: (h.level - 1) * 18 }}><b className="text-blue-700">H{h.level}</b> <span className="text-slate-700">{h.text}</span></p>) : <p className="text-sm text-slate-500">No headings found.</p>}
      </Card>
      <Card title="Keyword density">
        <Table head={["Keyword", "Count", "Density"]} rows={deep.keywords.map((k: any) => [k.word, k.count, `${k.density}%`])} />
      </Card>
    </div>
  );
  if (section === "Technical SEO") return (
    <div>
      <Card title="Redirects & indexation"><Rows rows={[
        ["Redirect chain", deep.chain.map((c: any) => `${c.url} → ${c.status}`).join("  ·  ")],
        ["Canonical", deep.page.canonical || "—"], ["Robots meta", deep.page.robotsMeta || "—"],
        ["robots.txt", deep.robots.present ? `Present${deep.robots.sitemapDeclared ? ", sitemap declared" : ""}` : "Missing"],
        ["sitemap.xml", deep.sitemap ? "Present" : "Missing"], ["llms.txt", deep.llmsTxt ? "Present" : "Missing"],
        ["AI crawlers", deep.robots.aiBots.map((b: any) => `${b.bot}: ${b.blocked ? "blocked" : "allowed"}`).join(" · ")],
      ]} /></Card>
      <Card title="Tech detector"><p className="text-sm text-slate-700">{deep.tech.length ? deep.tech.join(" · ") : "No platform signals detected from headers."}</p></Card>
      <Card title="Domain / DNS">
        <Rows rows={Object.entries(deep.dns).map(([k, v]: any) => [k, v.length ? v.join("  ·  ") : "—"])} />
      </Card>
    </div>
  );
  if (section === "Page Analysis") return (
    <div>
      <Card title={`Schema / structured data (${deep.schema.types.join(", ") || "none"})`}>
        {deep.schema.raw.length ? deep.schema.raw.map((s: string, i: number) => <pre key={i} className="mb-2 max-h-64 overflow-auto rounded-xl bg-slate-900 p-3 text-xs text-emerald-200">{s}</pre>)
          : <p className="text-sm text-slate-500">No JSON-LD structured data on this page.</p>}
      </Card>
      <Card title="Link finder">
        <p className="mb-2 text-sm text-slate-600">{deep.links.internal.length} internal · {deep.links.external.length} external links on this page.</p>
        <Table head={["Link", "Anchor", "Type"]} rows={[...deep.links.internal, ...deep.links.external].slice(0, 100).map((l: any) => [
          <span key="h" className="block max-w-md truncate text-blue-700">{l.href}</span>, l.text || "—", l.internal ? "Internal" : "External"])} />
      </Card>
      <Card title="Internal link graph (crawled pages)">
        <div className="space-y-1.5 text-sm">
          {graph.map((g) => <p key={g.url} className="truncate"><span className="font-medium text-blue-700">{g.url}</span> <span className="text-slate-400">→ {g.out.length} crawled page{g.out.length === 1 ? "" : "s"}</span></p>)}
        </div>
      </Card>
    </div>
  );
  if (section === "Performance") return (
    <Card title="Performance (server-measured)">
      <Rows rows={[["Response time", `${deep.performance.responseMs} ms`], ["HTML size", `${Math.round(deep.performance.htmlBytes / 1024)} KB`],
        ["Scripts", deep.performance.scripts], ["Stylesheets", deep.performance.styles], ["Images", deep.performance.images],
        ["Compression", deep.performance.compression || "none"], ["Cache-Control", deep.performance.cache || "—"]]} />
      <p className="mt-3 text-sm text-slate-500">{deep.performance.note}</p>
      <h4 className="mb-2 mt-4 font-bold text-slate-900">Image resource sizes</h4>
      <Table head={["Resource", "Size", "Status"]} rows={deep.resources.map((r: any) => [<span key="u" className="block max-w-md truncate text-blue-700">{r.url}</span>, r.bytes ? `${Math.round(r.bytes / 1024)} KB` : "—", r.status])} />
    </Card>
  );
  if (section === "Mobile") return (
    <Card title="Mobile">
      <Rows rows={[["Viewport meta", deep.mobile.viewport || "Missing"], ["Zoom", /user-scalable\s*=\s*no/.test(deep.mobile.viewport) ? "Disabled (bad)" : "Allowed"]]} />
      <p className="mt-3 text-sm text-slate-500">{deep.mobile.note}</p>
    </Card>
  );
  if (section === "Technical Checks") return (
    <Card title="HTTPS, security headers & response">
      <Rows rows={[["Status", deep.status], ["HTTPS", deep.url.startsWith("https:") ? "Yes" : "No"],
        ...["strict-transport-security", "content-security-policy", "x-frame-options", "x-content-type-options", "referrer-policy", "permissions-policy", "content-encoding", "server"].map((k): [string, any] => [k, deep.headers[k] || "—"] )]} />
    </Card>
  );
  if (section === "Social") return (
    <Card title="Social / Open Graph">
      <Rows rows={[...Object.entries(deep.social.og), ...Object.entries(deep.social.twitter)].map(([k, v]: any) => [k, v || "—"])} />
      {deep.social.og["og:image"] && <img src={deep.social.og["og:image"]} alt="Open Graph preview" loading="lazy" className="mt-3 max-w-md rounded-xl border border-slate-200" />}
      <p className="mt-3 text-sm text-slate-600">Profiles: {deep.social.profiles.length ? deep.social.profiles.join(" · ") : "none linked"}</p>
    </Card>
  );
  if (section === "Snippet") return (
    <Card title="Snippet editor">
      <label className="text-sm font-semibold text-slate-700">Title ({snippetTitle.length}/60)</label>
      <input value={snippetTitle} onChange={(e) => setSnippetTitle(e.target.value)} className="mb-1 mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
      <Bar value={(snippetTitle.length / 60) * 100} color={snippetTitle.length > 60 ? "#dc2626" : "#059669"} />
      <label className="mt-4 block text-sm font-semibold text-slate-700">Meta description ({snippetDesc.length}/160)</label>
      <textarea value={snippetDesc} onChange={(e) => setSnippetDesc(e.target.value)} rows={3} className="mb-1 mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
      <Bar value={(snippetDesc.length / 160) * 100} color={snippetDesc.length > 160 ? "#dc2626" : "#059669"} />
      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4">
        <p className="text-sm text-slate-600">{new URL(deep.url).hostname}</p>
        <p className="truncate text-xl text-blue-800">{snippetTitle || "Page title"}</p>
        <p className="text-sm text-slate-600">{snippetDesc || "Meta description preview…"}</p>
      </div>
      <p className="mt-2 text-xs text-slate-400">Preview only — edit here to test lengths, then apply the change on your site.</p>
    </Card>
  );
  return (
    <Card title="Content Quality">
      <Rows rows={[["Word count", deep.page.words], ["Readability (Flesch)", deep.readability.flesch], ["Reading grade", deep.readability.grade],
        ["Avg sentence length", `${deep.readability.avgSentence} words`], ["Author", deep.page.author || "—"],
        ["Published", deep.page.published || "—"], ["Modified", deep.page.modified || "—"],
        ["Thin content", deep.page.words < 300 ? "Yes — under 300 words" : "No"]]} />
      <p className="mt-3 text-sm text-slate-500">Duplicate title/description across the crawl: {report.site.duplicateTitles} / {report.site.duplicateDescriptions} pages.</p>
    </Card>
  );
}

// ---- Google Search Console panel + traffic value estimate ----

// Rough average Ads CPC (USD) by topic, used only for the estimate.
// Real CPC varies by country, keyword and competition — hence the range.
const CPC_TOPICS: [RegExp, number, string][] = [
  [/lawyer|attorney|legal|law firm|injury|settlement/i, 12, "legal"],
  [/loan|mortgage|insurance|credit|finance|bank|invest|tax/i, 8, "finance"],
  [/doctor|clinic|health|medical|dental|therapy/i, 6, "health"],
  [/software|saas|hosting|vpn|seo|marketing|agency|developer|web design/i, 5, "tech/services"],
  [/buy|shop|price|store|product|shoes|clothing/i, 1.5, "e-commerce"],
  [/course|learn|school|academy|training|tutorial/i, 2, "education"],
  [/hotel|flight|travel|tour|rent/i, 2.5, "travel/local"],
];
function estimateCpc(text: string): { cpc: number; topic: string } {
  for (const [re, cpc, topic] of CPC_TOPICS) if (re.test(text)) return { cpc, topic };
  return { cpc: 1.2, topic: "general" };
}
const money = (n: number) => "$" + Math.round(n).toLocaleString();

function TrafficValue({ report, gscData }: any) {
  let visits: number, basis: string, confidence: string, cpcText: string;
  if (gscData?.totals) {
    visits = Math.round((gscData.totals.clicks / 28) * 30);
    basis = `your real Search Console clicks (${gscData.totals.clicks.toLocaleString()} clicks in the last 28 days, scaled to a month)`;
    confidence = "based on real clicks";
    cpcText = (gscData.topQueries || []).map((q: any) => q.query).join(" ") + " " + report.host;
  } else {
    const indexable = report.pages.filter((p: PageSum) => p.indexable && p.status === 200).length;
    visits = Math.round(indexable * 8 * (report.health / 100));
    basis = `crawl data only (${indexable} indexable pages × a rough 8 visits/page/month, adjusted by site health ${report.health}%)`;
    confidence = "rough guess — connect Search Console for a click-based estimate";
    cpcText = report.host + " " + report.pages.slice(0, 20).map((p: PageSum) => p.title).join(" ");
  }
  const { cpc, topic } = estimateCpc(cpcText);
  const mid = visits * cpc;
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-bold text-slate-900">Organic Traffic Value <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">ESTIMATE</span></h3>
      <div className="mt-2 flex flex-wrap items-end gap-x-3">
        <span className="text-4xl font-extrabold text-slate-900">{money(mid * 0.5)} – {money(mid * 2)}</span>
        <span className="pb-1 text-sm text-slate-500">per month, equivalent Ads spend</span>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Method: estimated organic visits (<b>{visits.toLocaleString()}/month</b>, from {basis}) × an average Ads cost-per-click
        of about <b>${cpc.toFixed(2)}</b> for {topic} topics. Shown as a wide range because real CPC varies by country and keyword.
      </p>
      <p className="mt-1 text-xs text-slate-400">This is an estimate of what the same traffic might cost in Google Ads — not the value of the website, not revenue, and not a guaranteed figure. Confidence: {confidence}.</p>
    </div>
  );
}

function GscPanel({ gsc, props, property, data, msg, onProperty, onDisconnect, report, imported, selected, setSelected, summaries, onImport, onRemove, onAudit, loading }: any) {
  return (
    <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-slate-900">Google Search Console</h2>
          <p className="text-sm text-slate-500">Connect read-only to see real clicks, impressions, queries and index status next to your audit. We never write to your Search Console.</p>
        </div>
        {!gsc.connected && (
          gsc.configured === false
            ? <span className="rounded-xl bg-slate-100 px-5 py-2.5 font-semibold text-slate-500">Connection setup pending</span>
            : <a href="/api/site-auditor/gsc?action=connect" className="rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white hover:bg-blue-700">Connect Google Search Console</a>
        )}
        {gsc.connected && <button onClick={onDisconnect} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">Disconnect</button>}
      </div>
      {msg && <p className="mt-3 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">{msg}</p>}
      {gsc.connected && (
        <div className="mt-3">
          <label className="text-sm font-semibold text-slate-700">Property: </label>
          <select value={property} onChange={(e) => onProperty(e.target.value)} className="ml-1 max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900">
            <option value="">Choose your site…</option>
            {props.map((p: any) => <option key={p.siteUrl} value={p.siteUrl}>{p.siteUrl}</option>)}
          </select>
          {props.length === 0 && <p className="mt-2 text-sm text-slate-500">Loading properties… if none appear, this Google account may have no verified Search Console properties.</p>}
          {props.length > 0 && (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-bold text-slate-900">Import sites from Search Console</h3>
              <p className="mt-1 text-sm text-slate-500">Tick the sites you want in Site Auditor, then import. Imported sites are saved in this browser (the auditor has no accounts), so they are here next time you open this page on this device.</p>
              <div className="mt-3 space-y-2">
                {props.map((p: any) => {
                  const already = imported.some((s: any) => s.siteUrl === p.siteUrl);
                  return (
                    <label key={p.siteUrl} className="flex flex-wrap items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm">
                      <input type="checkbox" disabled={already} checked={already || selected.includes(p.siteUrl)}
                        onChange={(e) => setSelected(e.target.checked ? [...selected, p.siteUrl] : selected.filter((x: string) => x !== p.siteUrl))} />
                      <span className="min-w-0 flex-1 break-all font-medium text-slate-800">{p.siteUrl}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{p.siteUrl.startsWith("sc-domain:") ? "Domain" : "URL prefix"}</span>
                      <span className="text-xs text-slate-400">{p.permission}</span>
                      {already && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">Imported</span>}
                    </label>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button disabled={!selected.length} onClick={() => onImport(selected)}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                  Import selected{selected.length ? ` (${selected.length})` : ""}
                </button>
                <button onClick={() => onImport(props.map((p: any) => p.siteUrl))}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-50">
                  Import all {props.length} sites
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {imported.length > 0 && (
        <div className="mt-4">
          <h3 className="font-bold text-slate-900">My imported sites ({imported.length})</h3>
          {!gsc.connected && <p className="mt-1 text-sm text-slate-500">Saved in this browser. Connect Google Search Console to see clicks/impressions and audit with Search Console data.</p>}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {imported.map((s: any) => {
              const sum = summaries[s.siteUrl];
              return (
                <div key={s.siteUrl} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="break-all font-bold text-slate-900">{s.siteUrl}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {gsc.connected
                      ? (sum ? `${sum.clicks.toLocaleString()} clicks · ${sum.impressions.toLocaleString()} impressions (28 days)` : "Loading Search Console summary…")
                      : "Search Console not connected"}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {s.lastScore !== null && s.lastScore !== undefined
                      ? <>Last audit score: <b style={{ color: scoreColor(s.lastScore) }}>{s.lastScore}%</b>{s.lastAuditAt ? ` · ${new Date(s.lastAuditAt).toLocaleDateString()}` : ""}</>
                      : "Not audited yet"}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button disabled={loading} onClick={() => onAudit(s)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                      {loading ? "Auditing…" : "Audit site"}
                    </button>
                    <button onClick={() => onRemove(s.siteUrl)}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {data && (
        <div className="mt-4">
          <p className="text-sm text-slate-500">Last 28 days ({data.startDate} to {data.endDate}) for <b className="text-slate-800">{data.property}</b></p>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[["Clicks", data.totals.clicks.toLocaleString()], ["Impressions", data.totals.impressions.toLocaleString()],
              ["Average CTR", `${(data.totals.ctr * 100).toFixed(1)}%`], ["Average position", data.totals.position ? data.totals.position.toFixed(1) : "—"]].map(([label, v]: any) => (
              <div key={label} className="rounded-2xl bg-slate-50 p-4 text-center">
                <div className="text-2xl font-extrabold text-slate-900">{v}</div><div className="text-sm text-slate-500">{label}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div>
              <h3 className="mb-2 font-bold text-slate-900">Top queries</h3>
              <Table head={["Query", "Clicks", "Impr.", "Pos."]}
                rows={data.topQueries.slice(0, 15).map((q: any) => [<span key="q" className="block max-w-[220px] truncate">{q.query}</span>, q.clicks.toLocaleString(), q.impressions.toLocaleString(), q.position.toFixed(1)])} />
            </div>
            <div>
              <h3 className="mb-2 font-bold text-slate-900">Top pages</h3>
              <Table head={["Page", "Clicks", "Impr.", "Pos."]}
                rows={data.topPages.slice(0, 15).map((p: any) => [<span key="p" className="block max-w-[220px] truncate text-blue-700">{p.page}</span>, p.clicks.toLocaleString(), p.impressions.toLocaleString(), p.position.toFixed(1)])} />
            </div>
          </div>
          {report && <p className="mt-3 text-xs text-slate-400">Crawled pages now show their Search Console clicks/impressions in the PAGES tab. Index coverage per page uses Google's quota-limited URL Inspection API (up to 5 pages per check).</p>}
        </div>
      )}
    </div>
  );
}
