import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { createCustomerSession, setCustomerSessionCookie } from "@/lib/customer-auth";
import {
  DUMMY_PASSWORD_HASH,
  clearLoginFailures,
  getClientIp,
  loginLockResponse,
  recordLoginFailure,
} from "@/lib/login-guard";

export const dynamic = "force-dynamic";

// POST /api/auth/login { email, password }
// Brute-force guard: 5 failed tries per account / 10 per IP within
// 15 minutes locks further attempts with 429 (see lib/login-guard).
export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const ip = getClientIp(req);

    const locked = await loginLockResponse("customer", cleanEmail, ip);
    if (locked) return locked;

    const row = await (await getDb()).prepare("SELECT * FROM customers WHERE email = ?").get(cleanEmail) as Record<string, unknown> | undefined;
    // Always run bcrypt (against a dummy hash for unknown emails) so the
    // response time does not reveal whether the account exists.
    const ok = await bcrypt.compare(
      String(password || ""),
      row ? (row.password_hash as string) : DUMMY_PASSWORD_HASH
    );
    if (!row || !ok) {
      await recordLoginFailure("customer", cleanEmail, ip);
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    // Correct password from here on: reset the failure counter even if the
    // email still needs verification.
    await clearLoginFailures("customer", cleanEmail);
    if (!row.email_verified) {
      return NextResponse.json(
        { error: "Please verify your email first. Check your inbox for the verification link.", needsVerification: true, email: cleanEmail },
        { status: 403 }
      );
    }

    const token = await createCustomerSession(row.id as number);
    await setCustomerSessionCookie(token);
    return NextResponse.json({ ok: true, name: row.name });
  } catch (e) {
    console.error("login failed", e);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
