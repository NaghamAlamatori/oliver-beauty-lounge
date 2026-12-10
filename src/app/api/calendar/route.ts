import { NextResponse } from "next/server";
import { listAppointments, getDashboardStats } from "@/lib/db/repositories/appointments";
import { listOffDays } from "@/lib/db/repositories/offDays";
import { listStaff } from "@/lib/db/repositories/staff";
import { getSalonSettings } from "@/lib/db/repositories/settings";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from") ?? undefined;
    const to = searchParams.get("to") ?? undefined;
    const staffId = searchParams.get("staffId") || undefined;
    const search = searchParams.get("search") || undefined;

    const settings = getSalonSettings();
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: settings.timezone,
    }).format(new Date());

    const appointments = listAppointments({
      fromDate: from,
      toDate: to,
      staffId,
      search,
    });
    const offDays = listOffDays({
      staffId,
      fromDate: from,
      toDate: to,
    });
    const staff = listStaff();
    const stats = getDashboardStats(today);

    return NextResponse.json({
      appointments,
      offDays,
      staff,
      settings,
      stats,
      today,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر تحميل بيانات التقويم.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
