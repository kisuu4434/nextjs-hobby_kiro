import EntryForm from "@/components/EntryForm";
import { SECTIONS, isCategory } from "@/lib/data";

export default async function NewEntry({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const cat = isCategory(category) ? category : "project";
  const sec = Object.values(SECTIONS).find((s) => s.category === cat)!;
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Add {sec.singular.toLowerCase()}</h1>
      <EntryForm category={cat} />
    </>
  );
}
