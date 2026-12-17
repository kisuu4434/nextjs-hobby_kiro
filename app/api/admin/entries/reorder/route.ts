import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { isCategory } from "@/lib/data";
import { query } from "@/lib/db";

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request);
  if ("error" in auth) return auth.error;
  const body = await request.json().catch(() => null);
  const ids: unknown = body?.ids;
  if (
    !isCategory(body?.category) ||
    !Array.isArray(ids) ||
    ids.length > 500 ||
    !ids.every((i) => typeof i === "string" && /^[0-9a-f-]{36}$/i.test(i))
  ) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  // One statement: position in the array becomes display_order.
  await query(
    `UPDATE entries e SET display_order = o.pos - 1, updated_at = now()
     FROM unnest($1::uuid[]) WITH ORDINALITY AS o(id, pos)
     WHERE e.id = o.id AND e.category = $2`,
    [ids, body.category],
  );
  revalidatePath("/");
  return Response.json({ ok: true });
}
