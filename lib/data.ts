import { query } from "./db";
import type { Category } from "./categories";
export { CATEGORIES, SECTIONS, isCategory } from "./categories";
export type { Category } from "./categories";

export type Entry = {
  id: string;
  category: Category;
  caption: string;
  image_url: string;
  thumbnail_url: string | null;
  image_alt: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

const COLS =
  "id, category, caption, image_url, thumbnail_url, image_alt, display_order, is_published, created_at, updated_at";

function normalize(r: Record<string, unknown>): Entry {
  return {
    ...(r as unknown as Entry),
    created_at: new Date(r.created_at as string).toISOString(),
    updated_at: new Date(r.updated_at as string).toISOString(),
  };
}

export async function listEntries(opts: {
  category?: Category;
  includeHidden?: boolean;
}): Promise<Entry[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.category) {
    params.push(opts.category);
    where.push(`category = $${params.length}`);
  }
  if (!opts.includeHidden) where.push("is_published = true");
  const rows = await query(
    `SELECT ${COLS} FROM entries ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY display_order ASC, created_at DESC`,
    params,
  );
  return rows.map(normalize);
}

export async function getEntry(id: string): Promise<Entry | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await query(`SELECT ${COLS} FROM entries WHERE id = $1`, [id]);
  return rows[0] ? normalize(rows[0]) : null;
}

export async function getSettings() {
  const rows = await query(
    "SELECT owner_name, caption FROM site_settings WHERE id = 1",
  );
  return rows[0] as { owner_name: string; caption: string };
}


