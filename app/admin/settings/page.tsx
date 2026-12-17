import SettingsForm from "@/components/SettingsForm";
import { getSettings } from "@/lib/data";

export default async function SettingsPage() {
  const s = await getSettings();
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Site settings</h1>
      <SettingsForm ownerName={s.owner_name} caption={s.caption} />
    </>
  );
}
