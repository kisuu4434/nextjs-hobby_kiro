import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getEntry } from "@/lib/data";
import { query } from "@/lib/db";
import { UploadError, processImage, removeFiles, saveImages } from "@/lib/images";
import { parseCaption } from "@/lib/validate";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(request);
  if ("error" in auth) return auth.error;
  const { id } = await params;
  const existing = await getEntry(id);
  if (!existing) return Response.json({ error: "Not found" }, { status: 404 });

  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Invalid form data" }, { status: 400 });

  let caption = existing.caption;
  if (form.has("caption")) {
    const c = parseCaption(form.get("caption"));
    if (!c.ok) return Response.json({ error: c.error }, { status: 400 });
    caption = c.value;
  }
  const published = form.has("is_published")
    ? form.get("is_published") === "true"
    : existing.is_published;

  let urls: { image_url: string; thumbnail_url: string } | null = null;
  const file = form.get("photo");
  if (file instanceof File && file.size > 0) {
    try {
      const { full, thumb } = await processImage(file);
      urls = await saveImages(full, thumb);
    } catch (e) {
      if (e instanceof UploadError) {
        return Response.json({ error: e.message }, { status: 400 });
      }
      console.error("upload failed", e);
      return Response.json({ error: "Could not store the photo." }, { status: 500 });
    }
  }

  try {
    await query(
      `UPDATE entries SET caption = $2, image_alt = $2, is_published = $3,
         image_url = COALESCE($4, image_url),
         thumbnail_url = COALESCE($5, thumbnail_url),
         updated_at = now()
       WHERE id = $1`,
      [id, caption, published, urls?.image_url ?? null, urls?.thumbnail_url ?? null],
    );
  } catch (e) {
    if (urls) await removeFiles([urls.image_url, urls.thumbnail_url]);
    console.error("update failed", e);
    return Response.json({ error: "Could not save the entry." }, { status: 500 });
  }
  if (urls) await removeFiles([existing.image_url, existing.thumbnail_url]);
  revalidatePath("/");
  return Response.json({ ok: true });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(request);
  if ("error" in auth) return auth.error;
  const { id } = await params;
  const existing = await getEntry(id);
  if (!existing) return Response.json({ error: "Not found" }, { status: 404 });
  await query("DELETE FROM entries WHERE id = $1", [id]);
  await removeFiles([existing.image_url, existing.thumbnail_url]);
  revalidatePath("/");
  return Response.json({ ok: true });
}
