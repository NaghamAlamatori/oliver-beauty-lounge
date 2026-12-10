import { SalonCalendarDashboard } from "@/components/calendar/SalonCalendarDashboard";
import {
  getDashboardStats,
  listAppointments,
} from "@/lib/db/repositories/appointments";
import { listOffDays } from "@/lib/db/repositories/offDays";
import { getSalonSettings } from "@/lib/db/repositories/settings";
import { listStaff } from "@/lib/db/repositories/staff";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSalonSettings();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: settings.timezone,
  }).format(new Date());

  const staff = listStaff();
  const appointments = listAppointments();
  const offDays = listOffDays();
  const stats = getDashboardStats(today);

  return (
    <SalonCalendarDashboard
      initialAppointments={appointments}
      initialOffDays={offDays}
      initialStaff={staff}
      initialSettings={settings}
      initialStats={stats}
      initialToday={today}
    />
  );
}
