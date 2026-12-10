import { SettingsView } from "@/components/settings/SettingsView";
import { getSalonSettings } from "@/lib/db/repositories/settings";
import { listStaff } from "@/lib/db/repositories/staff";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  const settings = getSalonSettings();
  const staff = listStaff();
  return <SettingsView initialSettings={settings} initialStaff={staff} />;
}
