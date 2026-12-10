import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  getStaffById,
  getStaffProfileStats,
  toggleStaffActive,
  updateStaff,
} from "@/lib/db/repositories/staff";
import { listAppointments } from "@/lib/db/repositories/appointments";
import { listOffDays } from "@/lib/db/repositories/offDays";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const staff = getStaffById(id);
    if (!staff) {
      return NextResponse.json(
        { error: "ملف الموظفة غير موجود." },
        { status: 404 }
      );
    }
    const stats = getStaffProfileStats(id);
    const appointments = listAppointments({ staffId: id });
    const offDays = listOffDays({ staffId: id });
    return NextResponse.json({ staff, stats, appointments, offDays });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر جلب ملف الموظفة.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    if (
      body &&
      typeof body.is_active === "boolean" &&
      Object.keys(body).length === 1
    ) {
      const staff = toggleStaffActive(id, body.is_active);
      return NextResponse.json({ staff });
    }

    const staff = updateStaff(id, body);
    return NextResponse.json({ staff });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "بيانات الموظفة غير صالحة." },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "تعذر تحديث بيانات الموظفة.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
