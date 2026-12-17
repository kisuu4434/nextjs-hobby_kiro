import { notFound } from "next/navigation";
import EntryForm from "@/components/EntryForm";
import { getEntry } from "@/lib/data";

export default async function EditEntry({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const entry = await getEntry(id);
  if (!entry) notFound();
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Edit entry</h1>
      <EntryForm category={entry.category} entry={entry} />
    </>
  );
}
