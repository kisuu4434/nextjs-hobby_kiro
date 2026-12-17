import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getSettings();
  return Response.json({ owner_name: s.owner_name, caption: s.caption });
}
