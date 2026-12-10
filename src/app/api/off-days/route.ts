import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  createOffDay,
  findConflictingAppointmentsForOffDay,
  listOffDays,
  OffDayConflictError,
} from "@/lib/db/repositories/offDays";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const checkStaffId = searchParams.get("checkStaffId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    if (checkStaffId && startDate && endDate) {
      const conflicts = findConflictingAppointmentsForOffDay(
        checkStaffId,
        startDate,
        endDate
      );
      return NextResponse.json({ conflicts });
    }

    const offDays = listOffDays();
    return NextResponse.json({ offDays });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر تحميل أيام العطلة.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const offDay = createOffDay(body);
    return NextResponse.json({ offDay }, { status: 201 });
  } catch (error) {
    if (error instanceof OffDayConflictError) {
      return NextResponse.json(
        { error: error.message, conflicts: error.conflicts },
        { status: 409 }
      );
    }
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "بيانات الإجازة غير صالحة." },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "تعذر حفظ يوم العطلة.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
