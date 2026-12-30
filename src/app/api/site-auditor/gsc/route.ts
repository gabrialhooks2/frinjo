import { NextRequest, NextResponse } from "next/server";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Google Search Console connection for the Site Auditor (read-only).
// OAuth reuses the site's existing Google client (GOOGLE_CLIENT_ID/SECRET).
// Owner setup still required in Google Cloud Console for that client:
//   1. Enable the "Google Search Console API".
//   2. Add redirect URI  https://frinjo.me/api/site-auditor/gsc?action=callback
//   3. Add scope https://www.googleapis.com/auth/webmasters.readonly to the
//      OAuth consent screen (read-only; verification may be required for
//      public users, test users work immediately).
// Until then Google will refuse the connect flow and the UI says so plainly.
// Tokens: refresh token stored only in an encrypted httpOnly cookie
// (AES-256-GCM, key derived from the client secret / GSC_COOKIE_SECRET).
// Never sent to browser JS, never logged.

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://frinjo.me";
const REDIRECT = `${SITE}/api/site-auditor/gsc?action=callback`;
const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const COOKIE = "gsc_token";
const STATE_COOKIE = "gsc_state";

function key(): Buffer {
  const secret = process.env.GSC_COOKIE_SECRET || process.env.GOOGLE_CLIENT_SECRET || "";
  return createHash("sha256").update(`gsc:${secret}`).digest();
}
function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), enc].map((b) => b.toString("base64url")).join(".");
}
function decrypt(value: string): string | null {
  try {
    const [iv, tag, enc] = value.split(".").map((s) => Buffer.from(s, "base64url"));
    const decipher = createDecipheriv("aes-256-gcm", key(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
  } catch { return null; }
}

async function accessToken(req: NextRequest): Promise<string | null> {
  const raw = req.cookies.get(COOKIE)?.value;
  if (!raw) return null;
  const refresh = decrypt(raw);
  if (!refresh) return null;
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID || "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
      refresh_token: refresh,
      grant_type: "refresh_token",
    }),
  });
  if (!r.ok) return null;
  const d = await r.json();
  return d.access_token || null;
}

async function gsc(token: string, path: string, init: RequestInit = {}) {
  const r = await fetch(`https://www.googleapis.com/webmasters/v3${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d?.error?.message || `Search Console API error (${r.status})`);
  return d;
}

const fmtDate = (d: Date) => d.toISOString().slice(0, 10);

export async function GET(req: NextRequest) {
  const action = req.nextUrl.searchParams.get("action") || "status";
  const configured = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  if (action === "status") {
    const connected = !!req.cookies.get(COOKIE)?.value;
    return NextResponse.json({ configured, connected });
  }

  if (action === "connect") {
    if (!configured) return NextResponse.json({ error: "Google connection is not set up on this server yet." }, { status: 503 });
    const state = randomBytes(16).toString("hex");
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!);
    url.searchParams.set("redirect_uri", REDIRECT);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", SCOPE);
    url.searchParams.set("access_type", "offline");
    url.searchParams.set("prompt", "consent");
    url.searchParams.set("state", state);
    const res = NextResponse.redirect(url.toString());
    res.cookies.set(STATE_COOKIE, state, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 600 });
    return res;
  }

  if (action === "callback") {
    const code = req.nextUrl.searchParams.get("code");
    const state = req.nextUrl.searchParams.get("state");
    const err = req.nextUrl.searchParams.get("error");
    const back = (msg: string) => NextResponse.redirect(`${SITE}/site-auditor?gsc=${msg}`);
    if (err) return back("denied");
    if (!code || !state || state !== req.cookies.get(STATE_COOKIE)?.value) return back("error");
    try {
      const r = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: process.env.GOOGLE_CLIENT_ID || "",
          client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
          code, grant_type: "authorization_code", redirect_uri: REDIRECT,
        }),
      });
      const d = await r.json();
      if (!r.ok || !d.refresh_token) return back("error");
      const res = back("connected");
      res.cookies.set(COOKIE, encrypt(d.refresh_token), {
        httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 90,
      });
      res.cookies.delete(STATE_COOKIE);
      return res;
    } catch { return back("error"); }
  }

  if (action === "disconnect") {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(COOKIE);
    return res;
  }

  // Authenticated data actions
  const token = await accessToken(req);
  if (!token) return NextResponse.json({ error: "Not connected to Google Search Console." }, { status: 401 });

  try {
    if (action === "properties") {
      const d = await gsc(token, "/sites");
      const properties = (d.siteEntry || [])
        .filter((s: any) => s.permissionLevel !== "siteUnverifiedUser")
        .map((s: any) => ({ siteUrl: s.siteUrl, permission: s.permissionLevel }));
      return NextResponse.json({ properties });
    }

    if (action === "summary") {
      // Totals only (last 28 days) — used for the imported-sites list.
      const property = req.nextUrl.searchParams.get("property") || "";
      if (!property) return NextResponse.json({ error: "Choose a Search Console property first." }, { status: 400 });
      const end = new Date(Date.now() - 2 * 864e5);
      const start = new Date(end.getTime() - 27 * 864e5);
      const d = await gsc(token, `/sites/${encodeURIComponent(property)}/searchAnalytics/query`, {
        method: "POST",
        body: JSON.stringify({ startDate: fmtDate(start), endDate: fmtDate(end), dimensions: [] }),
      });
      const t = d.rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
      return NextResponse.json({ property, totals: { clicks: t.clicks, impressions: t.impressions, ctr: t.ctr, position: t.position } });
    }

    if (action === "data") {
      const property = req.nextUrl.searchParams.get("property") || "";
      if (!property) return NextResponse.json({ error: "Choose a Search Console property first." }, { status: 400 });
      const end = new Date(Date.now() - 2 * 864e5); // GSC data lags ~2 days
      const start = new Date(end.getTime() - 27 * 864e5);
      const base = { startDate: fmtDate(start), endDate: fmtDate(end) };
      const enc = encodeURIComponent(property);
      const query = (body: any) => gsc(token, `/sites/${enc}/searchAnalytics/query`, { method: "POST", body: JSON.stringify(body) });
      const [totals, queries, pages] = await Promise.all([
        query({ ...base, dimensions: [] }),
        query({ ...base, dimensions: ["query"], rowLimit: 25 }),
        query({ ...base, dimensions: ["page"], rowLimit: 500 }),
      ]);
      const t = totals.rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
      return NextResponse.json({
        property, startDate: base.startDate, endDate: base.endDate,
        totals: { clicks: t.clicks, impressions: t.impressions, ctr: t.ctr, position: t.position },
        topQueries: (queries.rows || []).map((r: any) => ({ query: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })),
        topPages: (pages.rows || []).map((r: any) => ({ page: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })),
      });
    }

    if (action === "inspect") {
      // URL Inspection API: quota-limited, so capped at 5 URLs per call.
      const property = req.nextUrl.searchParams.get("property") || "";
      const urls = (req.nextUrl.searchParams.get("urls") || "").split(",").filter(Boolean).slice(0, 5);
      if (!property || !urls.length) return NextResponse.json({ error: "property and urls are required." }, { status: 400 });
      const results = await Promise.all(urls.map(async (inspectionUrl) => {
        try {
          const d = await gsc(token, "/urlInspection/index:inspect", {
            method: "POST",
            body: JSON.stringify({ inspectionUrl, siteUrl: property }),
          });
          const s = d.inspectionResult?.indexStatusResult || {};
          return { url: inspectionUrl, verdict: s.verdict || "UNKNOWN", coverage: s.coverageState || "", lastCrawl: s.lastCrawlTime || null };
        } catch (e: any) {
          return { url: inspectionUrl, verdict: "ERROR", coverage: e.message || "Inspection failed", lastCrawl: null };
        }
      }));
      return NextResponse.json({ results, note: "URL Inspection is quota-limited by Google; up to 5 pages per check." });
    }
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Search Console request failed." }, { status: 502 });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
