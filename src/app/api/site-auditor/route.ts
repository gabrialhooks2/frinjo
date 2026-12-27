import { NextRequest, NextResponse } from "next/server";
import { lookup } from "dns/promises";
import { auditCacheGet, auditCacheSet } from "@/lib/audit-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Loophalt Site Auditor — one-click public site report.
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

const UA = "LoophaltSiteAuditor/1.0 (+https://frinjo.me/site-auditor)";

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


type ComplianceStatus = "pass" | "partial" | "fail";
type ComplianceCheck = {
  id: string; name: string; status: ComplianceStatus;
  points: number; maxPoints: number; evidence: string; fix: string;
};

// --- Compliance helpers -----------------------------------------------------
// Server-side analysis of the fetched homepage HTML, plus the linked privacy /
// terms pages when found (timeout + 256 KB cap each, SSRF guard re-checked on
// every redirect hop). Detection is signal-based: a banner or policy injected
// purely by client-side JS may not appear in the raw HTML, so the report says
// so instead of claiming certainty.

function stripTags(fragment: string): string {
  return fragment
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&copy;/gi, "(c)").replace(/\u00a9/g, "(c)")
    .replace(/&#0?169;/g, "(c)").replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ").trim();
}

type PageLink = { href: string; text: string };
function extractLinks(pageHtml: string, base: URL): PageLink[] {
  const links: PageLink[] = [];
  const re = /<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(pageHtml)) !== null && links.length < 400) {
    try {
      const u = new URL(m[1].trim(), base);
      if (!["http:", "https:"].includes(u.protocol)) continue;
      links.push({ href: u.toString(), text: stripTags(m[2]).slice(0, 80) });
    } catch {}
  }
  return links;
}

async function fetchCapped(url: string, capBytes = 256_000): Promise<{ status: number; html: string } | null> {
  let current = url;
  for (let hop = 0; hop <= 3; hop++) {
    const u = new URL(current);
    if (!["http:", "https:"].includes(u.protocol) || !(await assertPublicHost(u.hostname))) return null;
    let r: Response;
    try {
      r = await fetchWithTimeout(current, { redirect: "manual" }, 8000);
    } catch { return null; }
    const loc = r.headers.get("location");
    if ([301, 302, 303, 307, 308].includes(r.status) && loc && hop < 3) {
      try { await r.body?.cancel(); } catch {}
      current = new URL(loc, current).toString();
      continue;
    }
    let body = "";
    try {
      const reader = r.body?.getReader();
      if (reader) {
        const chunks: Uint8Array[] = [];
        let total = 0;
        while (total < capBytes) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) { chunks.push(value); total += value.length; }
        }
        try { await reader.cancel(); } catch {}
        body = new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks.map((c) => Buffer.from(c))));
      }
    } catch {}
    return { status: r.status, html: body };
  }
  return null;
}

function findLink(links: PageLink[], patterns: RegExp[]): PageLink | null {
  for (const re of patterns) {
    const hit = links.find((l) => re.test(l.href) || re.test(l.text));
    if (hit) return hit;
  }
  return null;
}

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

  const cacheKey = `site-auditor:${target.toString()}`;
  const cached = auditCacheGet<Record<string, unknown>>(cacheKey);
  if (cached) {
    return NextResponse.json(cached, { headers: { "Cache-Control": "no-store" } });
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
  // Hacker / bot probe surface — the paths attackers request most, grouped
  // the way server logs show them. Status only; bodies are never read.
  const probePaths = [
    { path: "/.env", critical: true, category: "Environment files", label: "Environment file (.env)" },
    { path: "/.env.local", critical: true, category: "Environment files", label: "Local env file (.env.local)" },
    { path: "/.env.production", critical: true, category: "Environment files", label: "Production env file" },
    { path: "/wp-admin", critical: false, category: "WordPress & CMS", label: "WordPress admin (/wp-admin)" },
    { path: "/wp-login.php", critical: false, category: "WordPress & CMS", label: "WordPress login (/wp-login.php)" },
    { path: "/xmlrpc.php", critical: false, category: "WordPress & CMS", label: "WordPress XML-RPC" },
    { path: "/wp-config.php", critical: true, category: "WordPress & CMS", label: "WordPress config (DB password)" },
    { path: "/wp-config.php.bak", critical: true, category: "WordPress & CMS", label: "WordPress config backup" },
    { path: "/administrator", critical: false, category: "WordPress & CMS", label: "Joomla admin (/administrator)" },
    { path: "/shell.php", critical: true, category: "Script & backdoor candidates", label: "Web shell (shell.php)" },
    { path: "/cmd.php", critical: true, category: "Script & backdoor candidates", label: "Command shell (cmd.php)" },
    { path: "/upload.php", critical: false, category: "Script & backdoor candidates", label: "Upload endpoint (upload.php)" },
    { path: "/.git/config", critical: true, category: "Git & CI metadata", label: "Git repository (.git/config)" },
    { path: "/.git/HEAD", critical: true, category: "Git & CI metadata", label: "Git HEAD exposed" },
    { path: "/.svn/entries", critical: true, category: "Git & CI metadata", label: "SVN metadata exposed" },
    { path: "/phpinfo.php", critical: true, category: "Debug & server information", label: "phpinfo() page" },
    { path: "/info.php", critical: true, category: "Debug & server information", label: "PHP info page (info.php)" },
    { path: "/server-status", critical: true, category: "Debug & server information", label: "Apache server-status" },
    { path: "/.DS_Store", critical: false, category: "Debug & server information", label: ".DS_Store folder leak" },
    { path: "/backup.zip", critical: true, category: "Backups & configuration", label: "Site backup (backup.zip)" },
    { path: "/backup.sql", critical: true, category: "Backups & configuration", label: "Database dump (backup.sql)" },
    { path: "/db.sql", critical: true, category: "Backups & configuration", label: "Database dump (db.sql)" },
    { path: "/config.php.bak", critical: true, category: "Backups & configuration", label: "Config backup (config.php.bak)" },
    { path: "/config.bak", critical: true, category: "Backups & configuration", label: "Config backup (config.bak)" },
    { path: "/.aws/credentials", critical: true, category: "Cloud & SSH credentials", label: "AWS credentials file" },
    { path: "/.ssh/id_rsa", critical: true, category: "Cloud & SSH credentials", label: "SSH private key (.ssh/id_rsa)" },
    { path: "/id_rsa", critical: true, category: "Cloud & SSH credentials", label: "SSH private key (id_rsa)" },
    { path: "/admin", critical: false, category: "Admin & management routes", label: "Admin panel (/admin)" },
    { path: "/admin/login", critical: false, category: "Admin & management routes", label: "Admin login (/admin/login)" },
    { path: "/phpmyadmin", critical: false, category: "Admin & management routes", label: "phpMyAdmin panel" },
  ];
  const exposed = await Promise.all(
    probePaths.map(async (p) => {
      try {
        const r = await fetchWithTimeout(new URL(p.path, finalUrl).toString(), { redirect: "manual" }, 8000);
        const status = r.status;
        const location = (r.headers.get("location") || "").toLowerCase();
        try { await r.body?.cancel(); } catch {}
        // A redirect only counts when it leads to a login/admin page —
        // trailing-slash and www redirects are not an exposure.
        const redirectToPanel = [301, 302, 307, 308].includes(status) &&
          /(login|admin|wp-admin|phpmyadmin|sign-?in)/.test(location);
        const isExposed = p.critical ? status === 200 : status === 200 || redirectToPanel;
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
  let seoScore = Math.round((seoChecks.filter((c) => c.ok).length / seoChecks.length) * 100);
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


  // --- Compliance -----------------------------------------------------------
  // Weights (of 100): operator identity 25, cookie consent 20, privacy
  // policy 25, terms 15, company details 15.
  const pageText = stripTags(html);
  const footerHtml = /<footer[\s\S]*?<\/footer>/i.exec(html)?.[0] ?? "";
  const footerText = stripTags(footerHtml);
  const links = extractLinks(html, finalUrl);

  // 1) Operator identity (25): email 10, postal address 7, contact/about 8.
  const emailHits = new Set<string>();
  for (const m of html.matchAll(/mailto:([^"'?\s>]+)/gi)) {
    try { emailHits.add(decodeURIComponent(m[1]).toLowerCase()); } catch { emailHits.add(m[1].toLowerCase()); }
  }
  for (const m of pageText.matchAll(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi)) emailHits.add(m[0].toLowerCase());
  const emails = [...emailHits].filter(
    (e) => !/(example\.|your@|@example|@domain\.|@email\.|sentry|wixpress|\.png$|\.jpg$)/.test(e),
  );
  const postalPatterns: [RegExp, string][] = [
    [/\bp\.?\s?o\.?\s?box\s+\d+/i, "PO Box"],
    [/\b\d{1,6}\s+[A-Za-z0-9.'-]+(?:\s+[A-Za-z0-9.'-]+){0,3}\s+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Place|Pl|Highway|Hwy)\b/i, "street address"],
    [/\b(?:suite|ste|floor|unit)\s+\d+/i, "suite/floor"],
    [/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/, "UK postcode"],
    [/\b(?:registered office|postal address|mailing address|head office)\b/i, "office/address wording"],
  ];
  const postalSignals = postalPatterns.filter(([re]) => re.test(pageText)).map(([, label]) => label);
  const contactLink = findLink(links, [/contact/i, /about/i, /imprint|impressum/i]);
  const identityPoints = (emails.length ? 10 : 0) + (postalSignals.length ? 7 : 0) + (contactLink ? 8 : 0);
  const identityEvidence = [
    emails.length ? `Email found: ${emails.slice(0, 3).join(", ")}` : "No contact email found on the homepage",
    postalSignals.length ? `Postal signals: ${postalSignals.join(", ")}` : "No postal address signals",
    contactLink ? `Contact/about link: ${contactLink.href}` : "No contact/about page link",
  ].join(". ") + ".";

  // 2) Cookie consent (20): banner/consent tool 12, reject option 8.
  const consentTools = ["cookiebot", "onetrust", "cookieconsent", "tarteaucitron", "usercentrics", "didomi", "quantcast", "iubenda", "termly", "complianz", "borlabs", "osano", "trustarc", "cookieyes", "seers", "axeptio"];
  const lowerHtml = html.toLowerCase();
  const toolFound = consentTools.find((t) => lowerHtml.includes(t)) ?? null;
  const bannerText = /\bcookies?\b[^.]{0,120}\b(accept|consent|agree|allow|we use|this (site|website) uses|privacy)\b/i.test(pageText)
    || /\b(we use cookies|cookie (policy|settings|preferences|consent|banner)|gdpr|your privacy choices)\b/i.test(pageText);
  const consentCodeSignal = /cookie[-_ ]?consent|consent[-_ ]?(banner|manager|mode)|gtag\(\s*["']consent["']/i.test(html);
  const hasBanner = !!toolFound || bannerText || consentCodeSignal;
  const rejectWording = /\b(reject all|reject cookies|decline( all)?|deny( all)?|refuse( all)?|only necessary|necessary only|essential only|only essential|manage (cookies|preferences|consent)|cookie settings)\b/i.test(pageText);
  const cookiePoints = (hasBanner ? 12 : 0) + (hasBanner && rejectWording ? 8 : 0);
  const cookieEvidence = hasBanner
    ? `${toolFound ? `Consent tool detected: ${toolFound}. ` : bannerText ? "Cookie banner/consent wording found in homepage HTML. " : "Consent implementation signal found in page code (cookie-consent / consent mode); banner itself may be JavaScript-rendered. "}${rejectWording ? "Reject/decline or manage-preferences wording present." : "No reject/decline wording found — visitors may only be able to accept."}`
    : "No cookie consent banner or known consent tool (Cookiebot, OneTrust, Usercentrics, etc.) found in homepage HTML. A banner injected purely by JavaScript may not appear here.";

  // 3) Privacy policy (25): link 10, loads 5, content signals 10.
  const privacyLink = findLink(links, [/privacy[-_ ]?policy/i, /\/privacy\b/i, /datenschutz/i]);
  let privacyPoints = 0;
  let privacyEvidence = "No privacy policy link found on the homepage.";
  if (privacyLink) {
    privacyPoints += 10;
    const fetched = await fetchCapped(privacyLink.href);
    if (fetched && fetched.status === 200 && fetched.html.length > 200) {
      privacyPoints += 5;
      const pText = stripTags(fetched.html);
      const signals: string[] = [];
      if (/\b(data controller|controller|we collect|personal (data|information))\b/i.test(pText)) { privacyPoints += 4; signals.push("controller / data collected"); }
      if (/\b(retain|retention|how long we (keep|store)|storage period|keep your (data|information) for)\b/i.test(pText)) { privacyPoints += 3; signals.push("data retention"); }
      if (/\b(your rights|right to (access|delete|erasure|rectif|object|portability)|data subject)\b/i.test(pText)) { privacyPoints += 3; signals.push("user rights"); }
      privacyEvidence = `Privacy link loads (HTTP 200): ${privacyLink.href}. Content signals: ${signals.length ? signals.join(", ") : "none of controller/retention/rights wording found"}.`;
    } else {
      privacyEvidence = `Privacy link found (${privacyLink.href}) but the page did not load cleanly${fetched ? ` (HTTP ${fetched.status})` : ""}.`;
    }
  }

  // 4) Terms of service (15): link 10, loads 5.
  const termsLink = findLink(links, [/terms[-_ ](of[-_ ])?(service|use|conditions)/i, /\/terms\b/i, /\bagb\b/i]);
  let termsPoints = 0;
  let termsEvidence = "No terms of service / terms of use link found on the homepage.";
  if (termsLink) {
    termsPoints += 10;
    const fetched = await fetchCapped(termsLink.href);
    if (fetched && fetched.status === 200) {
      termsPoints += 5;
      termsEvidence = `Terms link loads (HTTP 200): ${termsLink.href}.`;
    } else {
      termsEvidence = `Terms link found (${termsLink.href}) but the page did not load cleanly${fetched ? ` (HTTP ${fetched.status})` : ""}.`;
    }
  }

  // 5) Company details (15): company name 6, registration/VAT 5, office 4.
  const companyScope = footerText || pageText;
  const copyrightName = /\(c\)\s*(?:\d{4}(?:\s*[-–]\s*\d{4})?\s*)?([A-Z][A-Za-z0-9&.'-]*(?:\s+[A-Z][A-Za-z0-9&.'-]*){0,4})/.exec(companyScope)?.[1]?.trim() ?? null;
  const legalSuffix = /\b(ltd|limited|llc|inc|corp|gmbh|pvt\.?\s*ltd|private limited|s\.a\.|b\.v\.|pty)\b/i.test(companyScope);
  const hasCompanyName = !!copyrightName || legalSuffix;
  const regWording = /\b(registration (number|no)|company (number|no)|registered in|vat( number| id| no)?|tax id|\bcin\b|\bntn\b|secp|chamber of commerce)\b/i.test(pageText);
  const officeWording = /\b(registered office|head office|registered address)\b/i.test(pageText);
  const companyPoints = (hasCompanyName ? 6 : 0) + (regWording ? 5 : 0) + (officeWording ? 4 : 0);
  const companyEvidence = [
    hasCompanyName ? `Company name signal${copyrightName ? `: (c) ${copyrightName}` : " (legal suffix in footer/page)"}` : "No company name / copyright owner signal in footer or page",
    regWording ? "Registration/VAT wording present" : "No company registration or VAT wording",
    officeWording ? "Registered/head office wording present" : "No registered office wording",
  ].join(". ") + ".";

  const complianceChecks: ComplianceCheck[] = [
    {
      id: "operator-identity", name: "Operator identity & contact",
      status: identityPoints >= 18 ? "pass" : identityPoints > 0 ? "partial" : "fail",
      points: identityPoints, maxPoints: 25, evidence: identityEvidence,
      fix: "Show who operates the site: a contact email, postal address and a contact/about page linked from the footer.",
    },
    {
      id: "cookie-consent", name: "Cookie consent banner",
      status: cookiePoints >= 20 ? "pass" : cookiePoints > 0 ? "partial" : "fail",
      points: cookiePoints, maxPoints: 20, evidence: cookieEvidence,
      fix: "Add a consent banner (e.g. Cookiebot, Usercentrics) with Accept and Reject options shown with equal prominence.",
    },
    {
      id: "privacy-policy", name: "Privacy policy",
      status: privacyPoints >= 20 ? "pass" : privacyPoints > 0 ? "partial" : "fail",
      points: privacyPoints, maxPoints: 25, evidence: privacyEvidence,
      fix: "Publish a privacy policy naming the data controller, what is collected, how long it is kept, and user rights — linked from every page footer.",
    },
    {
      id: "terms", name: "Terms of service",
      status: termsPoints >= 15 ? "pass" : termsPoints > 0 ? "partial" : "fail",
      points: termsPoints, maxPoints: 15, evidence: termsEvidence,
      fix: "Publish terms of service / terms of use and link them from the footer.",
    },
    {
      id: "company-details", name: "Company details",
      status: companyPoints >= 10 ? "pass" : companyPoints > 0 ? "partial" : "fail",
      points: companyPoints, maxPoints: 15, evidence: companyEvidence,
      fix: "Add legal company name, registration/VAT number and registered office address to the footer or imprint page.",
    },
  ];
  const complianceScore = complianceChecks.reduce((sum, c) => sum + c.points, 0);
  for (const c of complianceChecks) {
    if (c.status === "pass") findings.push({ severity: "good", title: `Compliance: ${c.name}`, detail: c.evidence });
    else findings.push({ severity: "warning", title: `Compliance: ${c.name} ${c.status === "fail" ? "missing" : "incomplete"}`, detail: c.evidence, fix: c.fix });
  }


  // --- Broken links ---------------------------------------------------------
  // Homepage links (internal + external), deduped, capped at 100 checked
  // (up to 70 internal + 30 external, filled from the rest) so the scan stays
  // fast. Parallel batches of 10, HEAD first with GET fallback, 5s timeout,
  // SSRF guard on every host. Status only — bodies are never read.
  const uniqueLinks = [...new Map(links.map((l) => [l.href, l])).values()];
  const isInternal = (href: string) => {
    try { return new URL(href).hostname === finalUrl.hostname; } catch { return false; }
  };
  const internalLinks = uniqueLinks.filter((l) => isInternal(l.href));
  const externalLinks = uniqueLinks.filter((l) => !isInternal(l.href));
  const linksToCheck = [...internalLinks.slice(0, 70), ...externalLinks.slice(0, 30)];
  for (const l of uniqueLinks) {
    if (linksToCheck.length >= 100) break;
    if (!linksToCheck.includes(l)) linksToCheck.push(l);
  }
  type LinkResult = { url: string; status: number; internal: boolean; state: "valid" | "redirect" | "broken" | "blocked" };
  const checkLink = async (href: string): Promise<LinkResult> => {
    const internal = isInternal(href);
    let u: URL;
    try { u = new URL(href); } catch { return { url: href, status: 0, internal, state: "broken" }; }
    if (!(await assertPublicHost(u.hostname))) return { url: href, status: 0, internal, state: "blocked" };
    try {
      let r = await fetchWithTimeout(href, { method: "HEAD", redirect: "manual" }, 5000);
      let status = r.status;
      try { await r.body?.cancel(); } catch {}
      if ([403, 405, 501].includes(status)) {
        r = await fetchWithTimeout(href, { method: "GET", redirect: "manual" }, 5000);
        status = r.status;
        try { await r.body?.cancel(); } catch {}
      }
      const state = status >= 200 && status < 300 ? "valid"
        : [301, 302, 303, 307, 308].includes(status) ? "redirect"
        : [401, 403, 429].includes(status) ? "blocked" : "broken";
      return { url: href, status, internal, state };
    } catch {
      return { url: href, status: 0, internal, state: "broken" };
    }
  };
  const linkResults: LinkResult[] = [];
  for (let i = 0; i < linksToCheck.length; i += 10) {
    linkResults.push(...(await Promise.all(linksToCheck.slice(i, i + 10).map((l) => checkLink(l.href)))));
  }
  const linkCounts = {
    valid: linkResults.filter((r) => r.state === "valid").length,
    redirect: linkResults.filter((r) => r.state === "redirect").length,
    broken: linkResults.filter((r) => r.state === "broken").length,
    blocked: linkResults.filter((r) => r.state === "blocked").length,
  };
  const brokenLinks = linkResults.filter((r) => r.state === "broken").slice(0, 25)
    .map((r) => ({ url: r.url, status: r.status, internal: r.internal }));
  const redirectLinks = linkResults.filter((r) => r.state === "redirect").slice(0, 10)
    .map((r) => ({ url: r.url, status: r.status, internal: r.internal }));
  seoChecks.push({
    name: "Broken links",
    ok: linkCounts.broken === 0,
    detail: `${linkCounts.broken} broken of ${linkResults.length} links checked (${linkCounts.valid} valid, ${linkCounts.redirect} redirect, ${linkCounts.blocked} blocked)`,
  });
  seoScore = Math.round((seoChecks.filter((c) => c.ok).length / seoChecks.length) * 100);
  if (linkCounts.broken > 0) {
    findings.push({
      severity: "warning",
      title: `${linkCounts.broken} broken link${linkCounts.broken === 1 ? "" : "s"} on the homepage`,
      detail: brokenLinks.slice(0, 5).map((b) => `${b.url} (${b.status || "no response"})`).join("; "),
      fix: "Fix or remove broken links — they lose visitors and waste crawl budget. See the Links tab for the full list.",
    });
  } else if (linkResults.length > 0) {
    findings.push({ severity: "good", title: "No broken links", detail: `All ${linkResults.length} homepage links checked respond (${linkCounts.valid} valid, ${linkCounts.redirect} redirect, ${linkCounts.blocked} blocked by bot protection).` });
  }

  // Scores
  let security = (https ? 25 : 0) + headersPassed * 9 + (exposedCount === 0 ? 30 : Math.max(0, 30 - exposedCount * 15));
  security = Math.max(0, Math.min(100, security));
  const perf = Math.max(0, Math.min(100, Math.round(100 - Math.max(0, responseMs - 300) / 30 - Math.max(0, pageBytes / 1024 - 200) / 20)));
  // Overall weighting: Security 40%, Performance 20%, SEO 20%, Compliance 20%
  // (section scores themselves are unchanged from the original method).
  const overall = Math.round(security * 0.4 + perf * 0.2 + seoScore * 0.2 + complianceScore * 0.2);
  const grade = overall >= 90 ? "A" : overall >= 80 ? "B" : overall >= 70 ? "C" : overall >= 55 ? "D" : "F";
  if (responseMs > 2000) findings.push({ severity: "warning", title: "Slow first response", detail: `Homepage took ${responseMs} ms to respond.`, fix: "Cache pages at the CDN and cut server work per request." });

  const order = { critical: 0, warning: 1, good: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  const payload = {
      reachable: true,
      scannedUrl: current,
      host: finalUrl.hostname,
      status: res!.status,
      https,
      responseMs,
      pageBytes,
      chain,
      scores: { overall, grade, security, performance: perf, seo: seoScore, compliance: complianceScore },
      compliance: {
        score: complianceScore,
        checks: complianceChecks,
        privacyUrl: privacyLink?.href ?? null,
        termsUrl: termsLink?.href ?? null,
        note: "Signal-based check of homepage HTML plus linked privacy/terms pages. Banners or details injected purely by JavaScript may not be detected; this is not legal advice.",
      },
      links: {
        totalFound: uniqueLinks.length,
        checked: linkResults.length,
        internal: linkResults.filter((r) => r.internal).length,
        external: linkResults.filter((r) => !r.internal).length,
        ...linkCounts,
        brokenLinks,
        redirectLinks,
        note: "Up to 100 homepage links checked (internal first). Blocked = the target refused our checker (401/403/429), which does not always mean the link is dead for visitors.",
      },
      headers: headerChecks,
      headersPassed,
      exposed: exposed.map(({ path, label, category, status, exposed: ex, critical }) => ({ path, label, category, status, exposed: ex, critical })),
      exposedCount,
      cookies,
      seo: { title, metaDesc, checks: seoChecks, robots, sitemap, lang },
      tech,
      findings,
      scannedAt: new Date().toISOString(),
  };
  auditCacheSet(cacheKey, payload);
  return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
}
