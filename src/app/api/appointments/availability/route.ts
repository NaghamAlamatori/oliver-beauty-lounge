import { NextResponse } from "next/server";
import {
  checkAppointmentAvailability,
  computeEndTime,
} from "@/lib/db/repositories/appointments";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const staffId = searchParams.get("staffId") ?? "";
    const date = searchParams.get("date") ?? "";
    const startTime = searchParams.get("startTime") ?? "";
    const duration = Number(searchParams.get("duration") ?? "30");
    const excludeId = searchParams.get("excludeId") ?? undefined;

    if (!staffId || !date || !startTime) {
      return NextResponse.json({
        available: true,
        endTime: null,
      });
    }

    const endTime = computeEndTime(startTime, duration);
    const result = checkAppointmentAvailability({
      staffId,
      date,
      startTime,
      endTime,
      excludeAppointmentId: excludeId,
    });

    return NextResponse.json({
      ...result,
      endTime,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر التحقق من التوفر.";
    return NextResponse.json(
      { available: false, message },
      { status: 400 }
    );
  }
}
