import { NextRequest, NextResponse } from "next/server";
import { lookup } from "dns/promises";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Loophalt Site Scan — one-click public site report.
// Safety: only public http(s) hosts, private/reserved IPs blocked (SSRF guard),
// exposed-path probes are status-only — response bodies of sensitive paths are
// never read, returned or displayed.

const hits = new Map<string, number[]>();
function throttled(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 10;
}

function isPrivateIp(ip: string): boolean {
  if (ip.includes(":")) {
    const l = ip.toLowerCase();
    return l === "::1" || l.startsWith("fe80") || l.startsWith("fc") || l.startsWith("fd") || l === "::";
  }
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => Number.isNaN(n))) return true;
  const [a, b] = p;
  return (
    a === 10 || a === 127 || a === 0 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

async function assertPublicHost(hostname: string): Promise<boolean> {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return false;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h) || h.includes(":")) return !isPrivateIp(h);
  try {
    const addrs = await lookup(h, { all: true });
    return addrs.length > 0 && addrs.every((a) => !isPrivateIp(a.address));
  } catch {
    return false;
  }
}

const UA = "LoophaltSiteScan/1.0 (+https://frinjo.me/site-scan)";

async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 12000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal, headers: { "User-Agent": UA, ...(init.headers || {}) } });
  } finally {
    clearTimeout(t);
  }
}

type Finding = { severity: "critical" | "warning" | "good"; title: string; detail: string; fix?: string };

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (throttled(ip)) {
    return NextResponse.json({ error: "Too many scans from this network — please wait a minute and try again." }, { status: 429 });
  }
  let raw = (req.nextUrl.searchParams.get("url") ?? "").trim();
  if (!raw) return NextResponse.json({ error: "Enter a website, e.g. example.com" }, { status: 400 });
  if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return NextResponse.json({ error: "That does not look like a valid website address." }, { status: 400 });
  }
  if (!["http:", "https:"].includes(target.protocol) || !(await assertPublicHost(target.hostname))) {
    return NextResponse.json({ error: "Only public websites can be scanned." }, { status: 400 });
  }

  const started = Date.now();
  const chain: { url: string; status: number }[] = [];
  let res: Response;
  let current = target.toString();
  try {
    for (let hop = 0; hop <= 5; hop++) {
      res = await fetchWithTimeout(current, { redirect: "manual" });
      chain.push({ url: current, status: res.status });
      const loc = res.headers.get("location");
      if ([301, 302, 303, 307, 308].includes(res.status) && loc && hop < 5) {
        const next = new URL(loc, current);
        if (!(await assertPublicHost(next.hostname))) break;
        try { await res.body?.cancel(); } catch {}
        current = next.toString();
        continue;
      }
      break;
    }
  } catch {
    return NextResponse.json(
      { error: `Could not reach ${target.hostname}. Check the address and try again.`, reachable: false },
      { status: 422 },
    );
  }
  const responseMs = Date.now() - started;
  const finalUrl = new URL(current);
  const https = finalUrl.protocol === "https:";
  const headers = res!.headers;

  // Read a capped slice of the homepage for SEO/tech checks.
  let html = "";
  let pageBytes = 0;
  try {
    const reader = res!.body?.getReader();
    if (reader) {
      const chunks: Uint8Array[] = [];
      let total = 0;
      while (total < 512_000) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) { chunks.push(value); total += value.length; }
      }
      try { await reader.cancel(); } catch {}
      pageBytes = total;
      html = new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks.map((c) => Buffer.from(c))));
    }
  } catch {}

  const findings: Finding[] = [];

  // Security headers
  const headerChecks = [
    { name: "Strict-Transport-Security (HSTS)", key: "strict-transport-security", fix: "Add Strict-Transport-Security: max-age=31536000; includeSubDomains" },
    { name: "Content-Security-Policy (CSP)", key: "content-security-policy", fix: "Add a Content-Security-Policy header to block injected scripts." },
    { name: "X-Frame-Options", key: "x-frame-options", fix: "Add X-Frame-Options: SAMEORIGIN to stop clickjacking." },
    { name: "X-Content-Type-Options", key: "x-content-type-options", fix: "Add X-Content-Type-Options: nosniff." },
    { name: "Referrer-Policy", key: "referrer-policy", fix: "Add Referrer-Policy: strict-origin-when-cross-origin." },
  ].map((h) => ({ name: h.name, present: !!headers.get(h.key), value: headers.get(h.key)?.slice(0, 120) ?? null, fix: h.fix }));
  const headersPassed = headerChecks.filter((h) => h.present).length;
  for (const h of headerChecks) {
    if (!h.present) findings.push({ severity: h.name.includes("CSP") || h.name.includes("HSTS") ? "critical" : "warning", title: `Missing ${h.name}`, detail: "This security header is not sent by the site.", fix: h.fix });
  }
  if (!https) findings.push({ severity: "critical", title: "No HTTPS", detail: "The site loads over plain HTTP — traffic can be read or changed in transit.", fix: "Install an SSL certificate and redirect all HTTP traffic to HTTPS." });
  else findings.push({ severity: "good", title: "HTTPS is on", detail: "Traffic to this site is encrypted." });

  // Cookies
  const setCookies: string[] = typeof (headers as any).getSetCookie === "function" ? (headers as any).getSetCookie() : [];
  const cookies = setCookies.map((c) => {
    const [pair, ...attrs] = c.split(";");
    const a = attrs.join(";").toLowerCase();
    return { name: pair.split("=")[0].trim(), secure: a.includes("secure"), httpOnly: a.includes("httponly"), sameSite: /samesite=(\w+)/.exec(a)?.[1] ?? null };
  });
  for (const c of cookies) {
    if (https && !c.secure) findings.push({ severity: "warning", title: `Cookie "${c.name}" missing Secure flag`, detail: "It can travel over plain HTTP.", fix: "Set the Secure flag on every cookie." });
    if (!c.httpOnly) findings.push({ severity: "warning", title: `Cookie "${c.name}" missing HttpOnly flag`, detail: "JavaScript can read it — risky if the site ever has an XSS hole.", fix: "Set HttpOnly on session/auth cookies." });
  }

  // Exposed paths — status only, body never read.
  const probePaths = [
    { path: "/.env", critical: true, label: "Environment file (.env)" },
    { path: "/.git/config", critical: true, label: "Git repository (.git/config)" },
    { path: "/.aws/credentials", critical: true, label: "AWS credentials file" },
    { path: "/phpinfo.php", critical: true, label: "phpinfo() page" },
    { path: "/wp-admin", critical: false, label: "WordPress admin (/wp-admin)" },
    { path: "/wp-login.php", critical: false, label: "WordPress login (/wp-login.php)" },
    { path: "/admin", critical: false, label: "Admin panel (/admin)" },
  ];
  const exposed = await Promise.all(
    probePaths.map(async (p) => {
      try {
        const r = await fetchWithTimeout(new URL(p.path, finalUrl).toString(), { redirect: "manual" }, 8000);
        const status = r.status;
        try { await r.body?.cancel(); } catch {}
        const isExposed = p.critical ? status === 200 : status === 200 || [301, 302, 307, 308].includes(status);
        return { ...p, status, exposed: isExposed };
      } catch {
        return { ...p, status: 0, exposed: false };
      }
    }),
  );
  const exposedCount = exposed.filter((e) => e.exposed && e.critical).length;
  for (const e of exposed) {
    if (e.exposed && e.critical) findings.push({ severity: "critical", title: `${e.label} is publicly reachable`, detail: `${e.path} returned HTTP ${e.status}. Anyone can request it.`, fix: `Block ${e.path} at the server/CDN and rotate any secrets it may contain.` });
    else if (e.exposed) findings.push({ severity: "warning", title: `${e.label} is reachable`, detail: `${e.path} returned HTTP ${e.status}.`, fix: "Protect admin paths with strong passwords, 2FA and rate limiting — or move them off the default path." });
  }
  if (exposedCount === 0) findings.push({ severity: "good", title: "No sensitive files exposed", detail: ".env, .git, cloud credentials and phpinfo are not publicly reachable." });

  // robots / sitemap (status only)
  const aux = async (path: string) => {
    try {
      const r = await fetchWithTimeout(new URL(path, finalUrl).toString(), { redirect: "follow" }, 8000);
      const ok = r.status === 200;
      try { await r.body?.cancel(); } catch {}
      return ok;
    } catch { return false; }
  };
  const [robots, sitemap] = await Promise.all([aux("/robots.txt"), aux("/sitemap.xml")]);

  // SEO basics
  const pick = (re: RegExp) => re.exec(html)?.[1]?.trim() ?? null;
  const title = pick(/<title[^>]*>([^<]+)<\/title>/i);
  const metaDesc = pick(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) || pick(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  const ogTitle = pick(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
  const canonical = pick(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  const viewport = /<meta[^>]+name=["']viewport["']/i.test(html);
  const lang = pick(/<html[^>]+lang=["']([^"']+)["']/i);
  const seoChecks = [
    { name: "Title tag", ok: !!title, detail: title ?? "Missing" },
    { name: "Meta description", ok: !!metaDesc, detail: metaDesc ? `${metaDesc.length} characters` : "Missing" },
    { name: "Open Graph title", ok: !!ogTitle, detail: ogTitle ?? "Missing — social shares will look plain" },
    { name: "Canonical URL", ok: !!canonical, detail: canonical ?? "Missing" },
    { name: "Single H1", ok: h1Count === 1, detail: `${h1Count} H1 tag(s) found` },
    { name: "Mobile viewport", ok: viewport, detail: viewport ? "Present" : "Missing — page will not scale on phones" },
    { name: "robots.txt", ok: robots, detail: robots ? "Reachable" : "Not found" },
    { name: "sitemap.xml", ok: sitemap, detail: sitemap ? "Reachable" : "Not found" },
  ];
  const seoScore = Math.round((seoChecks.filter((c) => c.ok).length / seoChecks.length) * 100);
  for (const c of seoChecks) if (!c.ok) findings.push({ severity: "warning", title: `SEO: ${c.name}`, detail: c.detail, fix: `Add/fix the ${c.name.toLowerCase()} on the homepage.` });

  // Tech detection
  const tech: string[] = [];
  const server = headers.get("server");
  const powered = headers.get("x-powered-by");
  if (headers.get("cf-ray")) tech.push("Cloudflare");
  if (headers.get("x-vercel-id")) tech.push("Vercel");
  if (html.includes("/_next/")) tech.push("Next.js");
  if (html.includes("wp-content") || html.includes("wp-includes")) tech.push("WordPress");
  if (html.includes("cdn.shopify.com")) tech.push("Shopify");
  if (html.includes("googletagmanager.com")) tech.push("Google Tag Manager");
  if (html.includes("google-analytics.com") || html.includes("gtag(")) tech.push("Google Analytics");
  if (html.includes("adsbygoogle")) tech.push("Google AdSense");
  if (powered) tech.push(powered.split("/")[0]);
  if (server && !tech.includes(server.split("/")[0])) tech.push(server.split("/")[0]);

  // Scores
  let security = (https ? 25 : 0) + headersPassed * 9 + (exposedCount === 0 ? 30 : Math.max(0, 30 - exposedCount * 15));
  security = Math.max(0, Math.min(100, security));
  const perf = Math.max(0, Math.min(100, Math.round(100 - Math.max(0, responseMs - 300) / 30 - Math.max(0, pageBytes / 1024 - 200) / 20)));
  const overall = Math.round(security * 0.5 + perf * 0.25 + seoScore * 0.25);
  const grade = overall >= 90 ? "A" : overall >= 80 ? "B" : overall >= 70 ? "C" : overall >= 55 ? "D" : "F";
  if (responseMs > 2000) findings.push({ severity: "warning", title: "Slow first response", detail: `Homepage took ${responseMs} ms to respond.`, fix: "Cache pages at the CDN and cut server work per request." });

  const order = { critical: 0, warning: 1, good: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return NextResponse.json(
    {
      reachable: true,
      scannedUrl: current,
      host: finalUrl.hostname,
      status: res!.status,
      https,
      responseMs,
      pageBytes,
      chain,
      scores: { overall, grade, security, performance: perf, seo: seoScore },
      headers: headerChecks,
      headersPassed,
      exposed: exposed.map(({ path, label, status, exposed: ex, critical }) => ({ path, label, status, exposed: ex, critical })),
      exposedCount,
      cookies,
      seo: { title, metaDesc, checks: seoChecks, robots, sitemap, lang },
      tech,
      findings,
      scannedAt: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
