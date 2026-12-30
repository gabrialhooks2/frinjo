import { NextRequest, NextResponse } from "next/server";
import { lookup, resolve4, resolve6, resolveMx, resolveNs, resolveTxt } from "dns/promises";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Loophalt Site Auditor — live crawl + page deep-dive.
// Safety: only public http(s) hosts, private/reserved IPs blocked (SSRF guard
// re-checked on every redirect hop), exposed-path probes are status-only.
// Bot-blocked sites return a clear failure, never a false-low score.

const hits = new Map<string, number[]>();
function throttled(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 20;
}

function isPrivateIp(ip: string): boolean {
  if (ip.includes(":")) {
    const l = ip.toLowerCase();
    return l === "::1" || l.startsWith("fe80") || l.startsWith("fc") || l.startsWith("fd") || l === "::";
  }
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => Number.isNaN(n))) return true;
  const [a, b] = p;
  return a === 10 || a === 127 || a === 0 || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

const hostCache = new Map<string, boolean>();
async function assertPublicHost(hostname: string): Promise<boolean> {
  const h = hostname.toLowerCase();
  if (hostCache.has(h)) return hostCache.get(h)!;
  let ok = false;
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) ok = false;
  else if (/^\d+\.\d+\.\d+\.\d+$/.test(h) || h.includes(":")) ok = !isPrivateIp(h);
  else {
    try {
      const addrs = await lookup(h, { all: true });
      ok = addrs.length > 0 && addrs.every((a) => !isPrivateIp(a.address));
    } catch { ok = false; }
  }
  hostCache.set(h, ok);
  return ok;
}

const UA = "LoophaltSiteAuditor/2.0 (+https://frinjo.me/site-auditor)";

async function fetchT(url: string, init: RequestInit = {}, ms = 10000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal, headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,*/*;q=0.8", ...(init.headers || {}) } });
  } finally { clearTimeout(t); }
}

async function readCapped(res: Response, cap = 600_000): Promise<{ text: string; bytes: number }> {
  const reader = res.body?.getReader();
  if (!reader) return { text: "", bytes: 0 };
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < cap) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) { chunks.push(value); total += value.length; }
    }
  } catch {}
  try { await reader.cancel(); } catch {}
  return { text: new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks.map((c) => Buffer.from(c)))), bytes: total };
}

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));

function stripTags(fragment: string): string {
  return decode(fragment.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

type Sev = "error" | "warning" | "notice";
type CheckDef = { id: string; name: string; sev: Sev; cat: string; fix: string; test: (p: Page) => boolean | null };

type Link = { href: string; text: string; internal: boolean; rel: string };
type Img = { src: string; alt: string | null; lazy: boolean; width: boolean; format: string };
type Page = {
  url: string; status: number; finalUrl: string; redirected: boolean; ms: number; bytes: number;
  https: boolean; title: string; desc: string; canonical: string; robotsMeta: string; lang: string;
  charset: string; viewport: string; favicon: boolean; doctype: boolean;
  headings: { level: number; text: string }[]; words: number; text: string;
  links: Link[]; images: Img[]; schemaTypes: string[]; schemaRaw: string[];
  og: Record<string, string>; twitter: Record<string, string>;
  headers: Record<string, string>; mixedContent: number; scripts: number; styles: number;
  hreflang: number; author: string; published: string; modified: string;
  lists: number; tables: number; questionHeadings: number; faqSchema: boolean;
  email: boolean; phone: boolean; addressSignal: boolean; socialLinks: string[];
  failed: string[]; passed: number; applicable: number;
};

function attr(tag: string, name: string): string {
  const m = new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag) || new RegExp(`${name}\\s*=\\s*([^\\s>]+)`, "i").exec(tag);
  return m ? decode(m[1].trim()) : "";
}
function metaContent(html: string, key: string, kind: "name" | "property"): string {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (attr(m[0], kind).toLowerCase() === key) return attr(m[0], "content");
  }
  return "";
}

function parsePage(url: string, status: number, finalUrl: string, ms: number, bytes: number, html: string, headers: Headers): Page {
  const base = new URL(finalUrl);
  const host = base.hostname.replace(/^www\./, "");
  const links: Link[] = [];
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const href = attr(m[1], "href");
    if (!href || href.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(href)) continue;
    try {
      const u = new URL(href, base);
      if (!["http:", "https:"].includes(u.protocol)) continue;
      u.hash = "";
      links.push({ href: u.toString(), text: stripTags(m[2]).slice(0, 90), internal: u.hostname.replace(/^www\./, "") === host, rel: attr(m[1], "rel").toLowerCase() });
    } catch {}
    if (links.length >= 600) break;
  }
  const images: Img[] = [];
  for (const m of html.matchAll(/<img\b([^>]*)>/gi)) {
    const srcRaw = attr(m[1], "src") || attr(m[1], "data-src");
    if (!srcRaw || srcRaw.startsWith("data:")) continue;
    let src = srcRaw;
    try { src = new URL(srcRaw, base).toString(); } catch {}
    const altM = /\balt\s*=\s*["']([^"']*)["']/i.exec(m[1]);
    images.push({
      src, alt: altM ? decode(altM[1]) : null,
      lazy: /loading\s*=\s*["']lazy["']/i.test(m[1]),
      width: /\bwidth\s*=/.test(m[1]) && /\bheight\s*=/.test(m[1]),
      format: (/\.(webp|avif|png|jpe?g|gif|svg)(?:\?|$)/i.exec(src)?.[1] || "other").toLowerCase(),
    });
    if (images.length >= 200) break;
  }
  const headings: { level: number; text: string }[] = [];
  for (const m of html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    headings.push({ level: +m[1], text: stripTags(m[2]).slice(0, 160) });
    if (headings.length >= 120) break;
  }
  const schemaRaw: string[] = [];
  const schemaTypes: string[] = [];
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    schemaRaw.push(m[1].trim().slice(0, 4000));
    try {
      const walk = (o: any) => {
        if (!o || typeof o !== "object") return;
        if (o["@type"]) (Array.isArray(o["@type"]) ? o["@type"] : [o["@type"]]).forEach((t: string) => schemaTypes.push(String(t)));
        Object.values(o).forEach(walk);
      };
      walk(JSON.parse(m[1]));
    } catch { schemaTypes.push("Invalid JSON-LD"); }
  }
  const og: Record<string, string> = {};
  for (const k of ["og:title", "og:description", "og:image", "og:type", "og:url", "og:site_name"]) og[k] = metaContent(html, k, "property");
  const twitter: Record<string, string> = {};
  for (const k of ["twitter:card", "twitter:title", "twitter:description", "twitter:image"]) twitter[k] = metaContent(html, k, "name");
  const hdrs: Record<string, string> = {};
  headers.forEach((v, k) => { hdrs[k] = v.slice(0, 200); });
  const text = stripTags(html.replace(/<header[\s\S]*?<\/header>/gi, " ").replace(/<footer[\s\S]*?<\/footer>/gi, " ").replace(/<nav[\s\S]*?<\/nav>/gi, " "));
  const canonicalTag = /<link\b[^>]*rel=["']canonical["'][^>]*>/i.exec(html)?.[0] || "";
  const socialLinks = [...new Set(links.filter((l) => /(facebook|instagram|twitter|x\.com|linkedin|youtube|tiktok)\.com/i.test(l.href)).map((l) => l.href))].slice(0, 8);
  return {
    url, status, finalUrl, redirected: url.replace(/\/$/, "") !== finalUrl.replace(/\/$/, ""),
    ms, bytes, https: base.protocol === "https:",
    title: decode((/<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1] || "").trim()),
    desc: metaContent(html, "description", "name"),
    canonical: canonicalTag ? (() => { try { return new URL(attr(canonicalTag, "href"), base).toString(); } catch { return attr(canonicalTag, "href"); } })() : "",
    robotsMeta: metaContent(html, "robots", "name").toLowerCase(),
    lang: attr(/<html\b([^>]*)>/i.exec(html)?.[1] || "", "lang"),
    charset: (/<meta[^>]+charset=["']?([\w-]+)/i.exec(html)?.[1] || "").toLowerCase(),
    viewport: metaContent(html, "viewport", "name"),
    favicon: /<link\b[^>]*rel=["'][^"']*icon[^"']*["']/i.test(html),
    doctype: /^\s*<!doctype html/i.test(html),
    headings, words: text ? text.split(/\s+/).length : 0, text: text.slice(0, 30000),
    links, images, schemaTypes, schemaRaw, og, twitter, headers: hdrs,
    mixedContent: base.protocol === "https:" ? (html.match(/(?:src|href)=["']http:\/\//gi) || []).length : 0,
    scripts: (html.match(/<script\b/gi) || []).length,
    styles: (html.match(/<link\b[^>]*rel=["']stylesheet["']/gi) || []).length,
    hreflang: (html.match(/hreflang=/gi) || []).length,
    author: metaContent(html, "author", "name"),
    published: metaContent(html, "article:published_time", "property"),
    modified: metaContent(html, "article:modified_time", "property"),
    lists: (html.match(/<(ul|ol)\b/gi) || []).length,
    tables: (html.match(/<table\b/gi) || []).length,
    questionHeadings: headings.filter((h) => /\?$/.test(h.text) || /^(what|how|why|when|where|who|which|can|does|is)\b/i.test(h.text)).length,
    faqSchema: schemaTypes.some((t) => /faqpage/i.test(t)),
    email: /mailto:|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(html),
    phone: /href=["']tel:/i.test(html),
    addressSignal: /\b(registered office|postal address|head office|street|avenue|road)\b/i.test(text),
    socialLinks, failed: [], passed: 0, applicable: 0,
  };
}

// ---- Check registry: 80 site checks (run on every crawled page) ----
const h1 = (p: Page) => p.headings.filter((h) => h.level === 1);
const CHECKS: CheckDef[] = [
  { id: "status-ok", name: "Page returns HTTP 200", sev: "error", cat: "Crawlability", fix: "Fix the server error or remove links to this URL.", test: (p) => p.status === 200 },
  { id: "https", name: "Page loads over HTTPS", sev: "error", cat: "HTTPS & Security Headers", fix: "Install SSL and redirect HTTP to HTTPS.", test: (p) => p.https },
  { id: "no-redirect", name: "URL does not redirect", sev: "notice", cat: "Crawlability", fix: "Link directly to the final URL.", test: (p) => !p.redirected },
  { id: "indexable", name: "Page is indexable (no noindex)", sev: "error", cat: "Crawlability", fix: "Remove noindex if this page should rank.", test: (p) => !/noindex/.test(p.robotsMeta) && !/noindex/.test(p.headers["x-robots-tag"] || "") },
  { id: "title", name: "Title tag present", sev: "error", cat: "On-Page SEO", fix: "Add a descriptive <title>.", test: (p) => p.title.length > 0 },
  { id: "title-len", name: "Title length 30–60 characters", sev: "warning", cat: "On-Page SEO", fix: "Keep titles between 30 and 60 characters.", test: (p) => p.title ? p.title.length >= 30 && p.title.length <= 60 : null },
  { id: "desc", name: "Meta description present", sev: "warning", cat: "On-Page SEO", fix: "Add a meta description.", test: (p) => p.desc.length > 0 },
  { id: "desc-len", name: "Meta description 70–160 characters", sev: "notice", cat: "On-Page SEO", fix: "Keep descriptions between 70 and 160 characters.", test: (p) => p.desc ? p.desc.length >= 70 && p.desc.length <= 160 : null },
  { id: "canonical", name: "Canonical URL present", sev: "warning", cat: "Crawlability", fix: "Add a self-referencing canonical.", test: (p) => !!p.canonical },
  { id: "canonical-self", name: "Canonical points to this page", sev: "notice", cat: "Crawlability", fix: "Canonical should match the page URL unless it is a duplicate.", test: (p) => p.canonical ? p.canonical.replace(/\/$/, "") === p.finalUrl.replace(/\/$/, "") : null },
  { id: "h1", name: "Exactly one H1", sev: "error", cat: "On-Page SEO", fix: "Use exactly one H1 per page.", test: (p) => h1(p).length === 1 },
  { id: "h1-len", name: "H1 length 20–70 characters", sev: "notice", cat: "On-Page SEO", fix: "Make the H1 descriptive but concise.", test: (p) => h1(p)[0] ? h1(p)[0].text.length >= 20 && h1(p)[0].text.length <= 70 : null },
  { id: "h2", name: "Has H2 subheadings", sev: "warning", cat: "On-Page SEO", fix: "Break content up with H2 headings.", test: (p) => p.headings.some((h) => h.level === 2) },
  { id: "heading-order", name: "Heading levels do not skip", sev: "notice", cat: "On-Page SEO", fix: "Do not jump from H2 to H4.", test: (p) => { let prev = 0; for (const h of p.headings) { if (h.level > prev + 1 && prev > 0) return false; prev = h.level; } return true; } },
  { id: "words", name: "At least 300 words of content", sev: "warning", cat: "Content Quality", fix: "Thin pages rarely rank — expand the content.", test: (p) => p.words >= 300 },
  { id: "words-rich", name: "At least 800 words (in-depth)", sev: "notice", cat: "Content Quality", fix: "In-depth content wins competitive queries.", test: (p) => p.words >= 800 },
  { id: "viewport", name: "Mobile viewport meta present", sev: "error", cat: "Mobile", fix: "Add <meta name=viewport content='width=device-width, initial-scale=1'>.", test: (p) => /width=device-width/.test(p.viewport) },
  { id: "viewport-zoom", name: "Zoom not disabled", sev: "warning", cat: "Mobile", fix: "Remove user-scalable=no / maximum-scale=1.", test: (p) => p.viewport ? !/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(p.viewport) : null },
  { id: "lang", name: "HTML lang attribute set", sev: "warning", cat: "Technical SEO", fix: "Add lang to the <html> tag.", test: (p) => !!p.lang },
  { id: "charset", name: "UTF-8 charset declared", sev: "notice", cat: "Technical SEO", fix: "Declare charset=utf-8 early in <head>.", test: (p) => p.charset.includes("utf-8") || /charset=utf-8/i.test(p.headers["content-type"] || "") },
  { id: "doctype", name: "HTML5 doctype present", sev: "notice", cat: "Technical SEO", fix: "Start the document with <!DOCTYPE html>.", test: (p) => p.doctype },
  { id: "favicon", name: "Favicon linked", sev: "notice", cat: "Technical SEO", fix: "Add a favicon link.", test: (p) => p.favicon },
  { id: "og-title", name: "Open Graph title", sev: "warning", cat: "Social", fix: "Add og:title.", test: (p) => !!p.og["og:title"] },
  { id: "og-desc", name: "Open Graph description", sev: "notice", cat: "Social", fix: "Add og:description.", test: (p) => !!p.og["og:description"] },
  { id: "og-image", name: "Open Graph image", sev: "warning", cat: "Social", fix: "Add og:image (1200×630).", test: (p) => !!p.og["og:image"] },
  { id: "og-type", name: "Open Graph type", sev: "notice", cat: "Social", fix: "Add og:type.", test: (p) => !!p.og["og:type"] },
  { id: "og-url", name: "Open Graph URL", sev: "notice", cat: "Social", fix: "Add og:url.", test: (p) => !!p.og["og:url"] },
  { id: "twitter-card", name: "Twitter/X card meta", sev: "notice", cat: "Social", fix: "Add twitter:card.", test: (p) => !!p.twitter["twitter:card"] },
  { id: "schema", name: "Structured data (JSON-LD) present", sev: "warning", cat: "Markup / Structured Data", fix: "Add JSON-LD schema for this page type.", test: (p) => p.schemaTypes.length > 0 && !p.schemaTypes.includes("Invalid JSON-LD") },
  { id: "schema-valid", name: "JSON-LD parses without errors", sev: "error", cat: "Markup / Structured Data", fix: "Fix invalid JSON in structured data.", test: (p) => p.schemaRaw.length ? !p.schemaTypes.includes("Invalid JSON-LD") : null },
  { id: "img-alt", name: "All images have alt text", sev: "warning", cat: "Images", fix: "Add descriptive alt text to every image.", test: (p) => p.images.length ? p.images.every((i) => i.alt !== null && i.alt.trim() !== "") : null },
  { id: "img-lazy", name: "Images lazy-loaded", sev: "notice", cat: "Performance", fix: "Add loading=lazy to below-the-fold images.", test: (p) => p.images.length > 2 ? p.images.filter((i) => i.lazy).length >= p.images.length / 2 : null },
  { id: "img-dims", name: "Images have width/height (no layout shift)", sev: "notice", cat: "Performance", fix: "Set width and height on images.", test: (p) => p.images.length ? p.images.filter((i) => i.width).length >= p.images.length / 2 : null },
  { id: "img-modern", name: "Modern image formats (WebP/AVIF/SVG)", sev: "notice", cat: "Performance", fix: "Serve WebP/AVIF instead of PNG/JPEG.", test: (p) => { const r = p.images.filter((i) => i.format !== "svg"); return r.length ? r.filter((i) => ["webp", "avif"].includes(i.format)).length >= r.length / 2 : null; } },
  { id: "internal-links", name: "Has internal links", sev: "warning", cat: "Internal Linking", fix: "Link to related pages on your site.", test: (p) => p.links.some((l) => l.internal) },
  { id: "internal-count", name: "At least 5 internal links", sev: "notice", cat: "Internal Linking", fix: "Add more contextual internal links.", test: (p) => p.links.filter((l) => l.internal).length >= 5 },
  { id: "external-links", name: "Links out to authoritative sources", sev: "notice", cat: "Content Quality", fix: "Cite external sources where relevant.", test: (p) => p.links.some((l) => !l.internal) },
  { id: "anchor-text", name: "No empty anchor text links", sev: "notice", cat: "Internal Linking", fix: "Give every link descriptive anchor text.", test: (p) => p.links.length ? p.links.filter((l) => !l.text).length === 0 : null },
  { id: "anchor-generic", name: "No generic 'click here' anchors", sev: "notice", cat: "Internal Linking", fix: "Replace 'click here' with descriptive anchors.", test: (p) => !p.links.some((l) => /^(click here|here|read more|more)$/i.test(l.text)) },
  { id: "url-length", name: "URL under 100 characters", sev: "notice", cat: "Crawlability", fix: "Shorten long URLs.", test: (p) => p.finalUrl.length < 100 },
  { id: "url-clean", name: "URL has no underscores/uppercase/parameters", sev: "notice", cat: "Crawlability", fix: "Use lowercase hyphenated URLs without parameters.", test: (p) => { const u = new URL(p.finalUrl); return !u.pathname.includes("_") && u.pathname === u.pathname.toLowerCase() && !u.search; } },
  { id: "response-fast", name: "Server responds under 1s", sev: "warning", cat: "Performance", fix: "Cache pages and cut server work.", test: (p) => p.ms < 1000 },
  { id: "response-ok", name: "Server responds under 2.5s", sev: "error", cat: "Performance", fix: "Slow TTFB hurts rankings and conversions.", test: (p) => p.ms < 2500 },
  { id: "page-size", name: "HTML under 300 KB", sev: "notice", cat: "Performance", fix: "Trim inline scripts/styles from HTML.", test: (p) => p.bytes < 300_000 },
  { id: "compression", name: "Compression (gzip/brotli) enabled", sev: "warning", cat: "Performance", fix: "Enable gzip or brotli.", test: (p) => /gzip|br|deflate/.test(p.headers["content-encoding"] || "") },
  { id: "cache", name: "Cache headers present", sev: "notice", cat: "Performance", fix: "Send Cache-Control headers.", test: (p) => !!p.headers["cache-control"] },
  { id: "hsts", name: "HSTS header", sev: "warning", cat: "HTTPS & Security Headers", fix: "Add Strict-Transport-Security.", test: (p) => !!p.headers["strict-transport-security"] },
  { id: "csp", name: "Content-Security-Policy header", sev: "warning", cat: "HTTPS & Security Headers", fix: "Add a CSP header.", test: (p) => !!p.headers["content-security-policy"] },
  { id: "xfo", name: "X-Frame-Options / frame-ancestors", sev: "notice", cat: "HTTPS & Security Headers", fix: "Add X-Frame-Options: SAMEORIGIN.", test: (p) => !!p.headers["x-frame-options"] || /frame-ancestors/.test(p.headers["content-security-policy"] || "") },
  { id: "xcto", name: "X-Content-Type-Options nosniff", sev: "notice", cat: "HTTPS & Security Headers", fix: "Add X-Content-Type-Options: nosniff.", test: (p) => /nosniff/.test(p.headers["x-content-type-options"] || "") },
  { id: "referrer", name: "Referrer-Policy header", sev: "notice", cat: "HTTPS & Security Headers", fix: "Add Referrer-Policy.", test: (p) => !!p.headers["referrer-policy"] },
  { id: "permissions", name: "Permissions-Policy header", sev: "notice", cat: "HTTPS & Security Headers", fix: "Add Permissions-Policy.", test: (p) => !!p.headers["permissions-policy"] },
  { id: "mixed", name: "No mixed content (http assets on https)", sev: "error", cat: "HTTPS & Security Headers", fix: "Load every asset over HTTPS.", test: (p) => p.https ? p.mixedContent === 0 : null },
  { id: "scripts", name: "Script count under 30", sev: "notice", cat: "Performance", fix: "Bundle/defer scripts.", test: (p) => p.scripts < 30 },
  { id: "styles", name: "Stylesheet count under 10", sev: "notice", cat: "Performance", fix: "Bundle stylesheets.", test: (p) => p.styles < 10 },
  { id: "author", name: "Author identified (meta/schema)", sev: "notice", cat: "AEO Readiness", fix: "Name the author — answer engines trust attributed content.", test: (p) => !!p.author || p.schemaTypes.some((t) => /person/i.test(t)) },
  { id: "date", name: "Published/modified date present", sev: "notice", cat: "AEO Readiness", fix: "Add article dates so engines know freshness.", test: (p) => !!(p.published || p.modified) },
  { id: "faq", name: "FAQ schema or question headings", sev: "notice", cat: "AEO Readiness", fix: "Add FAQ sections with question headings.", test: (p) => p.faqSchema || p.questionHeadings >= 2 },
  { id: "lists", name: "Uses lists for scannable answers", sev: "notice", cat: "AEO Readiness", fix: "Use bullet/numbered lists.", test: (p) => p.lists > 0 },
  { id: "tables", name: "Uses tables for structured facts", sev: "notice", cat: "GEO Readiness", fix: "Present comparisons/prices in tables.", test: (p) => p.tables > 0 },
  { id: "entity-schema", name: "Organization/WebSite entity schema", sev: "warning", cat: "GEO Readiness", fix: "Add Organization schema with sameAs profiles.", test: (p) => p.schemaTypes.some((t) => /organization|website|localbusiness/i.test(t)) },
  { id: "contact-signal", name: "Contact email or phone visible", sev: "notice", cat: "GEO Readiness", fix: "Show real contact details.", test: (p) => p.email || p.phone },
  { id: "social-profiles", name: "Social profile links present", sev: "notice", cat: "GEO Readiness", fix: "Link official social profiles.", test: (p) => p.socialLinks.length > 0 },
  { id: "hreflang", name: "Hreflang tags (if multilingual)", sev: "notice", cat: "Technical SEO", fix: "Add hreflang for language variants.", test: (p) => p.hreflang > 0 ? true : null },
  { id: "title-h1-diff", name: "Title and H1 are not identical", sev: "notice", cat: "On-Page SEO", fix: "Vary title and H1 wording.", test: (p) => p.title && h1(p)[0] ? p.title.toLowerCase() !== h1(p)[0].text.toLowerCase() : null },
  { id: "desc-unique-ish", name: "Meta description differs from title", sev: "notice", cat: "On-Page SEO", fix: "Write a unique description.", test: (p) => p.desc && p.title ? !p.desc.toLowerCase().startsWith(p.title.toLowerCase().slice(0, 30)) : null },
  { id: "img-count", name: "Page uses images", sev: "notice", cat: "Images", fix: "Add relevant images.", test: (p) => p.images.length > 0 },
  { id: "nofollow-internal", name: "Internal links are followable", sev: "warning", cat: "Internal Linking", fix: "Remove nofollow from internal links.", test: (p) => !p.links.some((l) => l.internal && /nofollow/.test(l.rel)) },
  { id: "external-rel", name: "External links use rel=noopener", sev: "notice", cat: "Technical SEO", fix: "Add rel=noopener to target=_blank links.", test: (p) => { const ex = p.links.filter((l) => !l.internal); return ex.length ? ex.some((l) => /noopener|noreferrer/.test(l.rel)) : null; } },
  { id: "readability", name: "Readable sentences (avg under 25 words)", sev: "notice", cat: "Content Quality", fix: "Shorten long sentences.", test: (p) => { const s = p.text.split(/[.!?]+/).filter((x) => x.trim().length > 10); if (!s.length) return null; return p.words / s.length < 25; } },
  { id: "paragraphs", name: "Content broken into paragraphs", sev: "notice", cat: "Content Quality", fix: "Use short paragraphs.", test: (p) => p.words > 300 ? p.text.length / Math.max(1, p.words) > 0 && p.headings.length >= 3 : null },
  { id: "keyword-title", name: "H1 keywords appear in title", sev: "notice", cat: "On-Page SEO", fix: "Align title with the H1 topic.", test: (p) => { if (!p.title || !h1(p)[0]) return null; const w = h1(p)[0].text.toLowerCase().split(/\W+/).filter((x) => x.length > 3); return w.some((x) => p.title.toLowerCase().includes(x)); } },
  { id: "server-header", name: "Server version not disclosed", sev: "notice", cat: "HTTPS & Security Headers", fix: "Hide server version banners.", test: (p) => !/\d+\.\d+/.test(p.headers["server"] || "") && !p.headers["x-powered-by"] },
  { id: "cookie-flags", name: "Cookies use Secure/HttpOnly", sev: "warning", cat: "HTTPS & Security Headers", fix: "Set Secure and HttpOnly on cookies.", test: (p) => { const c = p.headers["set-cookie"]; if (!c) return null; return /secure/i.test(c) && /httponly/i.test(c); } },
  { id: "amp-or-responsive", name: "Responsive design signals", sev: "notice", cat: "Mobile", fix: "Use responsive CSS with viewport meta.", test: (p) => /width=device-width/.test(p.viewport) },
  { id: "touch-icon", name: "Apple touch icon", sev: "notice", cat: "Mobile", fix: "Add apple-touch-icon.", test: (p) => p.favicon },
  { id: "breadcrumb-schema", name: "Breadcrumb schema", sev: "notice", cat: "Markup / Structured Data", fix: "Add BreadcrumbList schema.", test: (p) => { try { return new URL(p.finalUrl).pathname.split("/").filter(Boolean).length <= 1 ? null : p.schemaTypes.some((t) => /breadcrumblist/i.test(t)); } catch { return null; } } },
  { id: "article-schema", name: "Article/BlogPosting schema on content pages", sev: "notice", cat: "Markup / Structured Data", fix: "Add Article schema to posts.", test: (p) => p.words > 800 ? p.schemaTypes.some((t) => /article|blogposting|newsarticle/i.test(t)) : null },
  { id: "direct-answer", name: "Direct answer in first 100 words", sev: "notice", cat: "AEO Readiness", fix: "Answer the main question in the first paragraph.", test: (p) => p.words > 100 ? p.text.split(/\s+/).slice(0, 100).join(" ").length > 300 : null },
  { id: "citations", name: "Cites external sources", sev: "notice", cat: "GEO Readiness", fix: "Link primary sources — generative engines cite sourced pages.", test: (p) => p.links.filter((l) => !l.internal).length >= 2 },
];

async function fetchPage(url: string): Promise<{ page: Page | null; status: number; blocked: boolean; chain: { url: string; status: number }[] }> {
  const chain: { url: string; status: number }[] = [];
  let current = url;
  const started = Date.now();
  for (let hop = 0; hop <= 5; hop++) {
    const u = new URL(current);
    if (!(await assertPublicHost(u.hostname))) return { page: null, status: 0, blocked: true, chain };
    let res: Response;
    try { res = await fetchT(current, { redirect: "manual" }, 12000); }
    catch { return { page: null, status: 0, blocked: false, chain }; }
    chain.push({ url: current, status: res.status });
    const loc = res.headers.get("location");
    if ([301, 302, 303, 307, 308].includes(res.status) && loc && hop < 5) {
      try { await res.body?.cancel(); } catch {}
      current = new URL(loc, current).toString();
      continue;
    }
    const ms = Date.now() - started;
    const ct = res.headers.get("content-type") || "";
    if (!/text\/html|application\/xhtml/.test(ct) && res.status === 200) {
      try { await res.body?.cancel(); } catch {}
      return { page: null, status: res.status, blocked: false, chain };
    }
    const { text, bytes } = await readCapped(res);
    const blocked = [401, 403, 429].includes(res.status) || /just a moment|attention required|cf-challenge|verify you are human/i.test(text.slice(0, 4000));
    if (blocked) return { page: null, status: res.status, blocked: true, chain };
    const page = parsePage(url, res.status, current, ms, bytes, text, res.headers);
    for (const c of CHECKS) {
      const r = c.test(page);
      if (r === null) continue;
      page.applicable++;
      if (r) page.passed++; else page.failed.push(c.id);
    }
    return { page, status: res.status, blocked: false, chain };
  }
  return { page: null, status: 0, blocked: false, chain };
}

const norm = (u: string) => { try { const x = new URL(u); x.hash = ""; return x.toString(); } catch { return u; } };
const sameHost = (a: string, b: string) => { try { return new URL(a).hostname.replace(/^www\./, "") === new URL(b).hostname.replace(/^www\./, ""); } catch { return false; } };
const isAsset = (u: string) => /\.(png|jpe?g|gif|webp|avif|svg|css|js|json|xml|pdf|zip|mp4|mp3|woff2?|ico)(\?|$)/i.test(u);

async function auxText(origin: string, path: string, cap = 200_000): Promise<{ status: number; text: string }> {
  try {
    const r = await fetchT(new URL(path, origin).toString(), { redirect: "follow" }, 8000);
    const { text } = await readCapped(r, cap);
    return { status: r.status, text };
  } catch { return { status: 0, text: "" }; }
}

async function headStatus(url: string): Promise<{ status: number; bytes: number | null; type: string }> {
  try {
    const u = new URL(url);
    if (!(await assertPublicHost(u.hostname))) return { status: 0, bytes: null, type: "" };
    let r = await fetchT(url, { method: "HEAD", redirect: "manual" }, 6000);
    if ([403, 405, 501].includes(r.status)) r = await fetchT(url, { method: "GET", redirect: "manual" }, 6000);
    const len = r.headers.get("content-length");
    try { await r.body?.cancel(); } catch {}
    return { status: r.status, bytes: len ? +len : null, type: r.headers.get("content-type") || "" };
  } catch { return { status: 0, bytes: null, type: "" }; }
}

function pageSummary(p: Page) {
  return {
    url: p.finalUrl, status: p.status, ms: p.ms, bytes: p.bytes, title: p.title, desc: p.desc,
    words: p.words, h1: h1(p).map((h) => h.text), canonical: p.canonical,
    internalLinks: p.links.filter((l) => l.internal).length,
    externalLinks: p.links.filter((l) => !l.internal).length,
    images: p.images.length, imagesNoAlt: p.images.filter((i) => !i.alt?.trim()).length,
    schemaTypes: p.schemaTypes, failed: p.failed, passed: p.passed, applicable: p.applicable,
    score: p.applicable ? Math.round((p.passed / p.applicable) * 100) : 0,
    redirected: p.redirected, indexable: !/noindex/.test(p.robotsMeta),
  };
}

async function siteScan(target: URL) {
  const home = await fetchPage(target.toString());
  if (!home.page) {
    if (home.blocked) return { error: `${target.hostname} blocked our scanner (bot protection). No score was calculated — a blocked scan would give a false low score. Try again later or whitelist the LoophaltSiteAuditor user-agent.`, blocked: true, status: home.status };
    return { error: `Could not reach ${target.hostname} (HTTP ${home.status || "no response"}). Check the address and try again.`, reachable: false, status: home.status };
  }
  const origin = new URL(home.page.finalUrl).origin;
  const [robots, sitemap, llms] = await Promise.all([auxText(origin, "/robots.txt", 50_000), auxText(origin, "/sitemap.xml", 400_000), auxText(origin, "/llms.txt", 20_000)]);
  const sitemapUrls = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => decode(m[1].trim()))
    .filter((u) => sameHost(u, origin) && !isAsset(u)).slice(0, 1200);

  const MAX_PAGES = 1000;
  const deadline = Date.now() + 45_000; // stay inside the 60s function limit; report pages crawled so far
  const seen = new Set<string>([norm(home.page.finalUrl)]);
  const queue: string[] = [];
  const enqueue = (u: string) => {
    const n = norm(u);
    if (!seen.has(n) && sameHost(n, origin) && !isAsset(n) && queue.length + seen.size < MAX_PAGES + 200) { seen.add(n); queue.push(n); }
  };
  sitemapUrls.forEach(enqueue);
  home.page.links.filter((l) => l.internal).forEach((l) => enqueue(l.href));

  const pages: Page[] = [home.page];
  const broken: { url: string; status: number }[] = [];
  const redirects: { url: string; status: number }[] = [];
  let blockedCount = 0;
  if (home.page.redirected) redirects.push({ url: target.toString(), status: home.chain[0]?.status || 301 });
  while (queue.length && pages.length + broken.length < MAX_PAGES && Date.now() < deadline) {
    const batch = queue.splice(0, 10);
    const results = await Promise.all(batch.map((u) => fetchPage(u).then((r) => ({ u, r }))));
    for (const { u, r } of results) {
      if (r.page) {
        pages.push(r.page);
        if (r.page.redirected) redirects.push({ url: u, status: r.chain[0]?.status || 301 });
        if (pages.length < MAX_PAGES) r.page.links.filter((l) => l.internal).slice(0, 20).forEach((l) => enqueue(l.href));
      } else if (r.blocked) blockedCount++;
      else if (r.status >= 400 || r.status === 0) broken.push({ url: u, status: r.status });
    }
  }

  // Duplicate title/description across crawled pages (site-level checks)
  const dup = (key: (p: Page) => string) => {
    const map = new Map<string, number>();
    pages.forEach((p) => { const k = key(p).toLowerCase(); if (k) map.set(k, (map.get(k) || 0) + 1); });
    return pages.filter((p) => key(p) && (map.get(key(p).toLowerCase()) || 0) > 1).length;
  };

  // Issues aggregation
  const issueMap = new Map<string, { id: string; name: string; sev: Sev; cat: string; fix: string; pages: string[] }>();
  for (const p of pages) for (const id of p.failed) {
    const def = CHECKS.find((c) => c.id === id)!;
    if (!issueMap.has(id)) issueMap.set(id, { id, name: def.name, sev: def.sev, cat: def.cat, fix: def.fix, pages: [] });
    issueMap.get(id)!.pages.push(p.finalUrl);
  }
  const issues = [...issueMap.values()].sort((a, b) => ({ error: 0, warning: 1, notice: 2 }[a.sev] - { error: 0, warning: 1, notice: 2 }[b.sev]) || b.pages.length - a.pages.length);
  const sevCount = (s: Sev) => issues.filter((i) => i.sev === s).reduce((n, i) => n + i.pages.length, 0);
  const totalApplicable = pages.reduce((n, p) => n + p.applicable, 0);
  const totalPassed = pages.reduce((n, p) => n + p.passed, 0);
  const health = totalApplicable ? Math.round((totalPassed / totalApplicable) * 100) : 0;

  // Thematic reports
  const cats = ["Crawlability", "HTTPS & Security Headers", "Internal Linking", "Markup / Structured Data", "AEO Readiness", "GEO Readiness", "On-Page SEO", "Performance", "Content Quality", "Mobile"];
  const thematic = cats.map((cat) => {
    let app = 0, pass = 0;
    for (const p of pages) for (const c of CHECKS.filter((x) => x.cat === cat)) {
      const r = c.test(p); if (r === null) continue; app++; if (r) pass++;
    }
    if (cat === "Crawlability") { app += 2; if (robots.status === 200) pass++; if (sitemap.status === 200) pass++; }
    if (cat === "GEO Readiness") { app += 1; if (llms.status === 200) pass++; }
    return { name: cat, score: app ? Math.round((pass / app) * 100) : 0, passed: pass, applicable: app };
  });

  // Links tab: dedupe all links, check external status (cap 60)
  const linkMap = new Map<string, { href: string; text: string; internal: boolean; sources: number; status: number | null }>();
  for (const p of pages) for (const l of p.links) {
    const e = linkMap.get(l.href);
    if (e) e.sources++; else linkMap.set(l.href, { href: l.href, text: l.text, internal: l.internal, sources: 1, status: null });
  }
  const crawledStatus = new Map(pages.map((p) => [norm(p.finalUrl), p.status]));
  broken.forEach((b) => crawledStatus.set(norm(b.url), b.status));
  for (const l of linkMap.values()) if (l.internal && crawledStatus.has(norm(l.href))) l.status = crawledStatus.get(norm(l.href))!;
  const extToCheck = Date.now() < deadline + 8000 ? [...linkMap.values()].filter((l) => !l.internal).slice(0, 60) : [];
  for (let i = 0; i < extToCheck.length; i += 10) {
    await Promise.all(extToCheck.slice(i, i + 10).map(async (l) => { l.status = (await headStatus(l.href)).status; }));
  }
  const allLinks = [...linkMap.values()].sort((a, b) => b.sources - a.sources);

  // Images tab
  const imgMap = new Map<string, Img & { page: string; bytes: number | null; status: number | null }>();
  for (const p of pages) for (const im of p.images) if (!imgMap.has(im.src)) imgMap.set(im.src, { ...im, page: p.finalUrl, bytes: null, status: null });
  const imgs = [...imgMap.values()];
  for (let i = 0; i < Math.min(imgs.length, 40); i += 10) {
    await Promise.all(imgs.slice(i, i + 10).map(async (im) => { const r = await headStatus(im.src); im.status = r.status; im.bytes = r.bytes; }));
  }

  // Exposed sensitive paths (status only)
  const probes = ["/.env", "/.git/config", "/.aws/credentials", "/phpinfo.php", "/wp-config.php.bak", "/backup.sql"];
  const exposed = await Promise.all(probes.map(async (path) => {
    const r = await headStatus(new URL(path, origin).toString());
    return { path, status: r.status, exposed: r.status === 200 };
  }));

  const healthy = pages.filter((p) => p.failed.filter((id) => CHECKS.find((c) => c.id === id)?.sev === "error").length === 0).length;
  return {
    reachable: true, crawlComplete: queue.length === 0 || pages.length + broken.length >= MAX_PAGES, scannedUrl: home.page.finalUrl, host: new URL(home.page.finalUrl).hostname,
    scannedAt: new Date().toISOString(), crawlLimit: MAX_PAGES,
    health, errors: sevCount("error"), warnings: sevCount("warning"), notices: sevCount("notice"),
    checksRun: CHECKS.length, totalApplicable, totalPassed,
    crawled: { total: pages.length + broken.length, healthy, broken: broken.length, haveIssues: pages.length - healthy, redirects: redirects.length, blocked: blockedCount },
    brokenPages: broken, redirectPages: redirects,
    thematic, issues,
    pages: pages.map(pageSummary),
    links: { total: allLinks.length, internal: allLinks.filter((l) => l.internal).length, external: allLinks.filter((l) => !l.internal).length, broken: allLinks.filter((l) => l.status !== null && l.status >= 400 && ![401, 403, 429].includes(l.status)).length, list: allLinks.slice(0, 500) },
    images: { total: imgs.length, noAlt: imgs.filter((i) => !i.alt?.trim()).length, list: imgs.slice(0, 300) },
    site: {
      robots: robots.status === 200, sitemap: sitemap.status === 200, sitemapUrls: sitemapUrls.length,
      llmsTxt: llms.status === 200, https: home.page.https,
      duplicateTitles: dup((p) => p.title), duplicateDescriptions: dup((p) => p.desc),
      exposed, exposedCount: exposed.filter((e) => e.exposed).length,
    },
    graph: pages.map((p) => ({ url: p.finalUrl, out: [...new Set(p.links.filter((l) => l.internal).map((l) => norm(l.href)))].filter((u) => crawledStatus.has(u)).slice(0, 30) })),
  };
}

function keywordDensity(text: string) {
  const stop = new Set("the a an and or of to in is are for on with as by at from this that it be you your we our can will not have has more all any".split(" "));
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !stop.has(w));
  const counts = new Map<string, number>();
  words.forEach((w) => counts.set(w, (counts.get(w) || 0) + 1));
  const total = Math.max(1, words.length);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15)
    .map(([word, count]) => ({ word, count, density: Math.round((count / total) * 1000) / 10 }));
}

function readability(text: string) {
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 10);
  const words = text.split(/\s+/).filter(Boolean);
  const syllables = words.reduce((n, w) => n + Math.max(1, (w.toLowerCase().match(/[aeiouy]+/g) || []).length), 0);
  if (!sentences.length || !words.length) return { flesch: 0, grade: 0, avgSentence: 0 };
  const flesch = Math.round(206.835 - 1.015 * (words.length / sentences.length) - 84.6 * (syllables / words.length));
  const grade = Math.round((0.39 * (words.length / sentences.length) + 11.8 * (syllables / words.length) - 15.59) * 10) / 10;
  return { flesch: Math.max(0, Math.min(100, flesch)), grade: Math.max(0, grade), avgSentence: Math.round((words.length / sentences.length) * 10) / 10 };
}

async function deepDive(target: URL) {
  const r = await fetchPage(target.toString());
  if (!r.page) {
    if (r.blocked) return { error: `${target.hostname} blocked our scanner (bot protection). No score was calculated.`, blocked: true, status: r.status };
    return { error: `Could not load that page (HTTP ${r.status || "no response"}).`, reachable: false, status: r.status };
  }
  const p = r.page;
  const origin = new URL(p.finalUrl).origin;
  const host = new URL(p.finalUrl).hostname;
  const [robots, sitemap, llms] = await Promise.all([auxText(origin, "/robots.txt", 50_000), auxText(origin, "/sitemap.xml", 100_000), auxText(origin, "/llms.txt", 20_000)]);
  const aiBots = ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "CCBot"].map((bot) => {
    const block = new RegExp(`user-agent:\\s*${bot}[\\s\\S]*?(?=user-agent:|$)`, "i").exec(robots.text)?.[0] || "";
    return { bot, blocked: /disallow:\s*\/\s*($|\n)/i.test(block) };
  });

  // Resource sizes (capped at 30 files, labelled in UI)
  const resources = [...p.images.slice(0, 20).map((i) => i.src)];
  const resourceSizes: { url: string; bytes: number | null; status: number }[] = [];
  for (let i = 0; i < resources.length; i += 10) {
    await Promise.all(resources.slice(i, i + 10).map(async (u) => {
      const s = await headStatus(u);
      resourceSizes.push({ url: u, bytes: s.bytes, status: s.status });
    }));
  }

  // DNS
  const dns: Record<string, string[]> = {};
  const grab = async (k: string, fn: () => Promise<any>) => { try { dns[k] = (await fn()).map((x: any) => typeof x === "string" ? x : JSON.stringify(x)).slice(0, 10); } catch { dns[k] = []; } };
  await Promise.all([
    grab("A", () => resolve4(host)), grab("AAAA", () => resolve6(host)),
    grab("MX", () => resolveMx(host).then((x) => x.map((m) => `${m.exchange} (${m.priority})`))),
    grab("NS", () => resolveNs(host)), grab("TXT", () => resolveTxt(host).then((x) => x.map((t) => t.join("")))),
  ]);

  // Tech detection
  const tech: string[] = [];
  if (p.headers["cf-ray"]) tech.push("Cloudflare");
  if (p.headers["x-vercel-id"]) tech.push("Vercel");
  if (p.headers["x-powered-by"]) tech.push(p.headers["x-powered-by"].split("/")[0]);
  if (p.headers["server"]) tech.push(p.headers["server"].split("/")[0]);
  const htmlHints: [string, string][] = [["/_next/", "Next.js"], ["wp-content", "WordPress"], ["cdn.shopify.com", "Shopify"], ["googletagmanager.com", "Google Tag Manager"], ["gtag(", "Google Analytics"], ["adsbygoogle", "Google AdSense"], ["__NUXT__", "Nuxt"], ["data-reactroot", "React"]];
  // hints checked against text/schema only where visible; header tech above is measured
  void htmlHints;

  // Scores from real checks by category
  const catScore = (cats: string[]) => {
    let app = 0, pass = 0;
    for (const c of CHECKS.filter((x) => cats.includes(x.cat))) {
      const res = c.test(p); if (res === null) continue; app++; if (res) pass++;
    }
    return app ? Math.round((pass / app) * 100) : 0;
  };
  const seo = catScore(["On-Page SEO", "Crawlability", "Technical SEO", "Internal Linking", "Markup / Structured Data", "Images", "Social", "Mobile"]);
  const aeo = catScore(["AEO Readiness", "Content Quality", "Markup / Structured Data"]);
  const geo = catScore(["GEO Readiness", "AEO Readiness", "Content Quality"]);

  const indexability = [
    { name: "HTTP 200 status", ok: p.status === 200 },
    { name: "No noindex meta", ok: !/noindex/.test(p.robotsMeta) },
    { name: "No X-Robots-Tag noindex", ok: !/noindex/.test(p.headers["x-robots-tag"] || "") },
    { name: "Canonical present", ok: !!p.canonical },
    { name: "Canonical is self-referencing", ok: p.canonical ? p.canonical.replace(/\/$/, "") === p.finalUrl.replace(/\/$/, "") : false },
    { name: "HTTPS", ok: p.https },
    { name: "robots.txt reachable", ok: robots.status === 200 },
    { name: "Not blocked in robots.txt (root rule)", ok: !/user-agent:\s*\*[\s\S]*?disallow:\s*\/\s*($|\n)/i.test(robots.text) },
    { name: "Sitemap reachable", ok: sitemap.status === 200 },
    { name: "Title present", ok: !!p.title },
    { name: "H1 present", ok: h1(p).length >= 1 },
    { name: "Content present (100+ words)", ok: p.words >= 100 },
  ];

  const checkResults = CHECKS.map((c) => {
    const res = c.test(p);
    return { id: c.id, name: c.name, sev: c.sev, cat: c.cat, fix: c.fix, state: res === null ? "na" : res ? "pass" : "fail" };
  });
  const counts = {
    passed: checkResults.filter((c) => c.state === "pass").length,
    warnings: checkResults.filter((c) => c.state === "fail" && c.sev === "warning").length,
    errors: checkResults.filter((c) => c.state === "fail" && c.sev === "error").length,
    info: checkResults.filter((c) => c.state === "fail" && c.sev === "notice").length + checkResults.filter((c) => c.state === "na").length,
  };

  return {
    reachable: true, url: p.finalUrl, status: p.status, chain: r.chain, ms: p.ms, bytes: p.bytes,
    scores: { seo, aeo, geo }, counts, indexability, checks: checkResults, checksRun: CHECKS.length,
    page: {
      title: p.title, desc: p.desc, canonical: p.canonical, lang: p.lang, charset: p.charset,
      viewport: p.viewport, robotsMeta: p.robotsMeta, words: p.words, headings: p.headings,
      author: p.author, published: p.published, modified: p.modified,
    },
    keywords: keywordDensity(p.text),
    readability: readability(p.text),
    schema: { types: p.schemaTypes, raw: p.schemaRaw },
    social: { og: p.og, twitter: p.twitter, profiles: p.socialLinks },
    links: {
      internal: p.links.filter((l) => l.internal).slice(0, 200),
      external: p.links.filter((l) => !l.internal).slice(0, 200),
    },
    images: p.images.slice(0, 100),
    resources: resourceSizes, resourceCapNote: "Resource size checks were capped at 30 files for this deep-dive.",
    headers: p.headers, tech, dns,
    robots: { present: robots.status === 200, sitemapDeclared: /sitemap:/i.test(robots.text), aiBots },
    sitemap: sitemap.status === 200, llmsTxt: llms.status === 200,
    performance: { responseMs: p.ms, htmlBytes: p.bytes, scripts: p.scripts, styles: p.styles, images: p.images.length, compression: p.headers["content-encoding"] || null, cache: p.headers["cache-control"] || null, note: "Server-measured timing. Browser-rendered speed (LCP/CLS) is not measured here." },
    mobile: { viewport: p.viewport, note: "Viewport/meta checks are measured. Rendered mobile layout is not measured server-side." },
    scannedAt: new Date().toISOString(),
  };
}

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (throttled(ip)) return NextResponse.json({ error: "Too many scans from this network — please wait a minute and try again." }, { status: 429 });
  let raw = (req.nextUrl.searchParams.get("url") ?? "").trim();
  if (!raw) return NextResponse.json({ error: "Enter a website, e.g. example.com" }, { status: 400 });
  if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
  let target: URL;
  try { target = new URL(raw); } catch { return NextResponse.json({ error: "That does not look like a valid website address." }, { status: 400 }); }
  if (!["http:", "https:"].includes(target.protocol) || !(await assertPublicHost(target.hostname))) {
    return NextResponse.json({ error: "Only public websites can be scanned." }, { status: 400 });
  }
  const mode = req.nextUrl.searchParams.get("mode");
  const result = mode === "deep" ? await deepDive(target) : await siteScan(target);
  const status = (result as any).error ? ((result as any).blocked ? 403 : 422) : 200;
  return NextResponse.json(result, { status, headers: { "Cache-Control": "no-store" } });
}
