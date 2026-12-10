import { notFound } from "next/navigation";
import { StaffProfileView } from "@/components/staff/StaffProfileView";
import { listAppointments } from "@/lib/db/repositories/appointments";
import { listOffDays } from "@/lib/db/repositories/offDays";
import { getSalonSettings } from "@/lib/db/repositories/settings";
import {
  getStaffById,
  getStaffProfileStats,
} from "@/lib/db/repositories/staff";

export const dynamic = "force-dynamic";

export default async function StaffProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const staff = getStaffById(id);
  if (!staff) {
    notFound();
  }

  const stats = getStaffProfileStats(id);
  const appointments = listAppointments({ staffId: id });
  const offDays = listOffDays({ staffId: id });
  const settings = getSalonSettings();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: settings.timezone,
  }).format(new Date());

  return (
    <StaffProfileView
      initialStaff={staff}
      stats={stats}
      appointments={appointments}
      offDays={offDays}
      settings={settings}
      today={today}
    />
  );
}
