import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  createAppointment,
  listAppointments,
} from "@/lib/db/repositories/appointments";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const fromDate = searchParams.get("from") ?? undefined;
    const toDate = searchParams.get("to") ?? undefined;
    const staffId = searchParams.get("staffId") ?? undefined;
    const appointments = listAppointments({ fromDate, toDate, staffId });
    return NextResponse.json({ appointments });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر تحميل المواعيد.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const appointment = createAppointment(body);
    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "بيانات الموعد غير مكتملة." },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "تعذر حفظ الموعد.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
