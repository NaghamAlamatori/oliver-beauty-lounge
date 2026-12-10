import { NextResponse } from "next/server";
import { listAppointments } from "@/lib/db/repositories/appointments";
import { getReportsSummary } from "@/lib/db/repositories/reports";
import { getSalonSettings } from "@/lib/db/repositories/settings";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const settings = getSalonSettings();
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: settings.timezone,
    }).format(new Date());

    const fromDate = searchParams.get("from") || today;
    const toDate = searchParams.get("to") || today;
    const staffId = searchParams.get("staffId") || undefined;

    const summary = getReportsSummary({ fromDate, toDate, staffId });
    const appointments = listAppointments({ fromDate, toDate, staffId });

    return NextResponse.json({ summary, appointments, fromDate, toDate });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر تحميل التقارير.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
