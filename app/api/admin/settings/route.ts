import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { query } from "@/lib/db";
import { parseCaption } from "@/lib/validate";

export async function PUT(request: Request) {
  const auth = await requireAdminApi(request);
  if ("error" in auth) return auth.error;
  const body = await request.json().catch(() => null);
  const name = parseCaption(body?.owner_name, 100);
  if (!name.ok) {
    return Response.json({ error: name.error.replace("Caption", "Name") }, { status: 400 });
  }
  const caption = parseCaption(body?.caption, 300);
  if (!caption.ok) return Response.json({ error: caption.error }, { status: 400 });
  await query(
    "UPDATE site_settings SET owner_name = $1, caption = $2, updated_at = now() WHERE id = 1",
    [name.value, caption.value],
  );
  revalidatePath("/");
  return Response.json({ ok: true });
}
