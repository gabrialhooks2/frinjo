import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, mapAdminUser } from "@/lib/db";
import { createSession, setSessionCookie } from "@/lib/auth";
import {
  DUMMY_PASSWORD_HASH,
  clearLoginFailures,
  getClientIp,
  loginLockResponse,
  recordLoginFailure,
} from "@/lib/login-guard";

export const dynamic = "force-dynamic";

// POST /api/admin/login { email, password }
// Brute-force guard: 5 failed tries per account / 10 per IP within
// 15 minutes locks further attempts with 429 (see lib/login-guard).
export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const ip = getClientIp(req);

    const locked = await loginLockResponse("admin", cleanEmail, ip);
    if (locked) return locked;

    const row = await (await getDb()).prepare("SELECT * FROM admin_users WHERE email = ?").get(
      cleanEmail
    ) as Record<string, unknown> | undefined;
    // Always run bcrypt (against a dummy hash for unknown emails) so the
    // response time does not reveal whether the account exists.
    const ok = await bcrypt.compare(
      String(password || ""),
      row ? mapAdminUser(row).passwordHash : DUMMY_PASSWORD_HASH
    );
    if (!row || !ok) {
      await recordLoginFailure("admin", cleanEmail, ip);
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    const admin = mapAdminUser(row);

    await clearLoginFailures("admin", cleanEmail);
    const token = await createSession(admin.id);
    await setSessionCookie(token);
    return NextResponse.json({ ok: true, name: admin.name });
  } catch (e) {
    console.error("login failed", e);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
