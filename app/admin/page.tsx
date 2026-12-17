import Link from "next/link";
import { SECTIONS } from "@/lib/data";
import { query } from "@/lib/db";

export default async function AdminHome() {
  const rows = await query(
    `SELECT category, count(*)::int AS total,
            count(*) FILTER (WHERE is_published)::int AS published
     FROM entries GROUP BY category`,
  );
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-3">
        {Object.entries(SECTIONS).map(([slug, s]) => {
          const r = rows.find((x) => x.category === s.category);
          return (
            <section key={slug} className="glass glass-solid p-6">
              <h2 className="text-xl font-semibold">{s.title}</h2>
              <p className="mt-2 text-4xl font-bold text-[var(--violet-300)]">
                {r?.total ?? 0}
              </p>
              <p className="hint mb-5">{r?.published ?? 0} published</p>
              <div className="flex flex-wrap gap-2">
                <Link href={`/admin/entries/new?category=${s.category}`} className="btn btn-primary btn-sm">
                  Add {s.singular.toLowerCase()}
                </Link>
                <Link href={`/admin/${slug}`} className="btn btn-sm">Manage</Link>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
