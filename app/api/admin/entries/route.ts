import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { isCategory, listEntries } from "@/lib/data";
import { query } from "@/lib/db";
import { UploadError, processImage, removeFiles, saveImages } from "@/lib/images";
import { parseCaption } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if ("error" in auth) return auth.error;
  const c = new URL(request.url).searchParams.get("category");
  if (c && !isCategory(c)) {
    return Response.json({ error: "Invalid category" }, { status: 400 });
  }
  const entries = await listEntries({
    category: c ? (c as never) : undefined,
    includeHidden: true,
  });
  return Response.json({ entries });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if ("error" in auth) return auth.error;

  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Invalid form data" }, { status: 400 });

  const category = form.get("category");
  if (!isCategory(category)) {
    return Response.json({ error: "Invalid category" }, { status: 400 });
  }
  const caption = parseCaption(form.get("caption"));
  if (!caption.ok) return Response.json({ error: caption.error }, { status: 400 });
  const file = form.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Photo is required." }, { status: 400 });
  }
  const published = form.get("is_published") !== "false";

  let urls;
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

  try {
    // New entries go first: one less than the smallest order in the category.
    const rows = await query(
      `INSERT INTO entries (category, caption, image_url, thumbnail_url, image_alt,
                            display_order, is_published, created_by)
       VALUES ($1, $2, $3, $4, $2,
               COALESCE((SELECT MIN(display_order) FROM entries WHERE category = $1), 1) - 1,
               $5, $6)
       RETURNING id`,
      [category, caption.value, urls.image_url, urls.thumbnail_url, published, auth.admin.id],
    );
    revalidatePath("/");
    return Response.json({ id: rows[0].id }, { status: 201 });
  } catch (e) {
    await removeFiles([urls.image_url, urls.thumbnail_url]);
    console.error("insert failed", e);
    return Response.json({ error: "Could not save the entry." }, { status: 500 });
  }
}
