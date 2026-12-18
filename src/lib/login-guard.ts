// Brute-force protection for password logins (admin + customer).
//
// Failed attempts are stored in the Turso database (login_attempts table,
// created by the schema in db.ts) so the counters are shared across every
// Vercel serverless instance — an in-memory counter would reset per instance.
//
// Rules:
//   - 5 failed attempts for one account (scope + email) within 15 minutes
//     locks that account until the oldest of those failures ages out.
//   - 10 failed attempts from one IP within 15 minutes locks that IP the
//     same way.
//   - Attempts made while locked are NOT recorded, so a lock always expires
//     on its own (max 15 minutes) and can never be extended by an attacker
//     into a permanent lockout of the real account owner.
//   - A successful login clears the account's failure history.
//
// The guard fails open: if the attempts table cannot be read/written, the
// error is logged and the login proceeds as before, so a guard problem can
// never take login down with it.
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export type LoginScope = "admin" | "customer";

const ACCOUNT_LIMIT = 5;
const IP_LIMIT = 10;
const WINDOW_MINUTES = 15;

// Compared against when the email does not exist, so unknown-email and
// wrong-password responses take the same time (no account enumeration
// via response timing). This is a hash of a throwaway string, not a secret.
export const DUMMY_PASSWORD_HASH =
  "$2a$10$2p63jV/43/zrJCnNx0t9Xuw7FB3rzd0xBXzCIMB.HgplTDBzOmY7O";

/** Client IP as seen by Vercel. x-real-ip is set by the platform. */
export function getClientIp(req: NextRequest): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}

/**
 * Seconds until the given set of failures stops locking, or 0 if the
 * failures are below the limit. `times` are failure timestamps (newest
 * first, UTC "YYYY-MM-DD HH:MM:SS" from SQLite datetime('now')).
 */
function retryAfterSeconds(times: string[], limit: number): number {
  if (times.length < limit) return 0;
  // The lock lifts when the oldest of the `limit` newest failures leaves
  // the window.
  const oldest = times[limit - 1];
  const unlockAt = Date.parse(oldest.replace(" ", "T") + "Z") + WINDOW_MINUTES * 60_000;
  return Math.max(1, Math.ceil((unlockAt - Date.now()) / 1000));
}

/**
 * Returns a ready-to-send 429 response if this account or IP is currently
 * locked, otherwise null (login may proceed).
 */
export async function loginLockResponse(
  scope: LoginScope,
  email: string,
  ip: string
): Promise<NextResponse | null> {
  try {
    const db = await getDb();
    const window = `-${WINDOW_MINUTES} minutes`;

    const accountFails = await db
      .prepare(
        `SELECT created_at FROM login_attempts
         WHERE scope = ? AND email = ? AND success = 0
           AND created_at > datetime('now', ?)
         ORDER BY created_at DESC, id DESC LIMIT ?`
      )
      .all(scope, email, window, ACCOUNT_LIMIT);
    let retry = retryAfterSeconds(
      accountFails.map((r) => String(r.created_at)),
      ACCOUNT_LIMIT
    );

    if (retry === 0 && ip !== "unknown") {
      const ipFails = await db
        .prepare(
          `SELECT created_at FROM login_attempts
           WHERE ip = ? AND success = 0
             AND created_at > datetime('now', ?)
           ORDER BY created_at DESC, id DESC LIMIT ?`
        )
        .all(ip, window, IP_LIMIT);
      retry = retryAfterSeconds(
        ipFails.map((r) => String(r.created_at)),
        IP_LIMIT
      );
    }

    if (retry === 0) return null;
    const minutes = Math.max(1, Math.ceil(retry / 60));
    return NextResponse.json(
      {
        error: `Too many failed login attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
        retryAfterSeconds: retry,
      },
      { status: 429, headers: { "Retry-After": String(retry) } }
    );
  } catch (e) {
    console.error("login guard check failed (failing open)", e);
    return null;
  }
}

/** Record one failed login attempt (also prunes rows older than a day). */
export async function recordLoginFailure(
  scope: LoginScope,
  email: string,
  ip: string
): Promise<void> {
  try {
    const db = await getDb();
    await db
      .prepare(
        "INSERT INTO login_attempts (scope, email, ip, success) VALUES (?, ?, ?, 0)"
      )
      .run(scope, email, ip);
    await db
      .prepare("DELETE FROM login_attempts WHERE created_at < datetime('now', '-1 day')")
      .run();
  } catch (e) {
    console.error("login guard record failed (failing open)", e);
  }
}

/** Clear an account's failure history after a successful login. */
export async function clearLoginFailures(
  scope: LoginScope,
  email: string
): Promise<void> {
  try {
    const db = await getDb();
    await db
      .prepare("DELETE FROM login_attempts WHERE scope = ? AND email = ? AND success = 0")
      .run(scope, email);
  } catch (e) {
    console.error("login guard clear failed (failing open)", e);
  }
}
