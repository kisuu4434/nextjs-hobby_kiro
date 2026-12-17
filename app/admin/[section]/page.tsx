import Link from "next/link";
import { notFound } from "next/navigation";
import EntryManager from "@/components/EntryManager";
import { SECTIONS, listEntries } from "@/lib/data";

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const sec = SECTIONS[section];
  if (!sec || !Object.hasOwn(SECTIONS, section)) notFound();
  const entries = await listEntries({ category: sec.category, includeHidden: true });
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{sec.title}</h1>
        <Link href={`/admin/entries/new?category=${sec.category}`} className="btn btn-primary">
          Add {sec.singular.toLowerCase()}
        </Link>
      </div>
      <EntryManager category={sec.category} initial={entries} />
    </>
  );
}
