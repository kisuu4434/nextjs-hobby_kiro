import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { clientIp, sameOrigin } from "@/lib/auth";
import { query } from "@/lib/db";
import { SESSION_COOKIE, cookieOptions, signSession } from "@/lib/session";

const MAX_FAILURES = 5;
const WINDOW_MINUTES = 15;
// Compared against when the email is unknown, so timing doesn't reveal accounts.
let dummyHash: string | undefined;
const getDummyHash = () => (dummyHash ??= bcrypt.hashSync("not-a-real-password", 12));

const invalid = () =>
  Response.json({ error: "Invalid email or password" }, { status: 401 });

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return Response.json({ error: "Bad origin" }, { status: 403 });
  }
  const ip = await clientIp();

  const [{ n }] = await query(
    `SELECT count(*)::int AS n FROM login_attempts
     WHERE ip = $1 AND attempted_at > now() - ($2 || ' minutes')::interval`,
    [ip, String(WINDOW_MINUTES)],
  );
  if (n >= MAX_FAILURES) {
    return Response.json(
      { error: "Too many attempts. Try again in 15 minutes." },
      { status: 429, headers: { "Retry-After": String(WINDOW_MINUTES * 60) } },
    );
  }

  let email = "";
  let password = "";
  try {
    const body = await request.json();
    email = String(body.email ?? "").trim().toLowerCase().slice(0, 254);
    password = String(body.password ?? "").slice(0, 200);
  } catch {
    return invalid();
  }

  const rows = await query(
    "SELECT id, password_hash FROM users WHERE email = $1 AND role = 'admin'",
    [email],
  );
  const user = rows[0];
  const ok = await bcrypt.compare(password, user?.password_hash ?? getDummyHash());
  if (!user || !ok) {
    await query("INSERT INTO login_attempts (ip) VALUES ($1)", [ip]);
    await query(
      "DELETE FROM login_attempts WHERE attempted_at < now() - interval '1 day'",
    );
    return invalid();
  }

  await query("DELETE FROM login_attempts WHERE ip = $1", [ip]);
  await query("UPDATE users SET last_login_at = now() WHERE id = $1", [user.id]);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await signSession(user.id), cookieOptions);
  return res;
}
