import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "./db";
import { SESSION_COOKIE, verifySession } from "./session";

export type Admin = { id: string; email: string };

/** Returns the admin for the current request, or null. Also checks the DB. */
export async function getAdmin(): Promise<Admin | null> {
  const jar = await cookies();
  const s = await verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!s) return null;
  const rows = await query(
    "SELECT id, email FROM users WHERE id = $1 AND role = 'admin'",
    [s.userId],
  ).catch(() => []);
  return rows[0] ?? null;
}

export async function requireAdminPage(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/login");
  return admin;
}

/** For route handlers: returns an error Response, or the admin. */
export async function requireAdminApi(
  request: Request,
): Promise<{ admin: Admin } | { error: Response }> {
  if (!sameOrigin(request)) {
    return { error: Response.json({ error: "Bad origin" }, { status: 403 }) };
  }
  const admin = await getAdmin();
  if (!admin) {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { admin };
}

/** CSRF defence for state-changing requests: Origin must match Host. */
export function sameOrigin(request: Request) {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const host =
      request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function clientIp() {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown"
  );
}
