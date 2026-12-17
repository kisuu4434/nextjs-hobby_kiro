import { isCategory, listEntries } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const c = new URL(request.url).searchParams.get("category");
  if (c && !isCategory(c)) {
    return Response.json({ error: "Invalid category" }, { status: 400 });
  }
  const entries = await listEntries({ category: c ? (c as never) : undefined });
  return Response.json({ entries });
}
