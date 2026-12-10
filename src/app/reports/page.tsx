import { ReportsDashboard } from "@/components/reports/ReportsDashboard";
import { getReportsSummary } from "@/lib/db/repositories/reports";
import { getSalonSettings } from "@/lib/db/repositories/settings";
import { listStaff } from "@/lib/db/repositories/staff";

export const dynamic = "force-dynamic";

export default function ReportsPage() {
  const settings = getSalonSettings();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: settings.timezone,
  }).format(new Date());

  const [y, m] = today.split("-").map(Number);
  const monthStart = `${y}-${String(m).padStart(2, "0")}-01`;
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const monthEnd = `${y}-${String(m).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  const summary = getReportsSummary({ fromDate: monthStart, toDate: monthEnd });
  const staff = listStaff();

  return (
    <ReportsDashboard
      initialSummary={summary}
      staff={staff}
      settings={settings}
      today={today}
      initialFrom={monthStart}
      initialTo={monthEnd}
    />
  );
}
