import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  deleteAppointment,
  getAppointmentById,
  updateAppointment,
  updateAppointmentStatus,
} from "@/lib/db/repositories/appointments";
import type { AppointmentStatus } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const appointment = getAppointmentById(id);
    if (!appointment) {
      return NextResponse.json({ error: "الموعد غير موجود." }, { status: 404 });
    }
    return NextResponse.json({ appointment });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر جلب تفاصيل الموعد.";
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

    if (body && typeof body.statusOnly === "string") {
      const updated = updateAppointmentStatus(
        id,
        body.statusOnly as AppointmentStatus
      );
      return NextResponse.json({ appointment: updated });
    }

    const updated = updateAppointment(id, body);
    return NextResponse.json({ appointment: updated });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "بيانات التعديل غير صالحة." },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "تعذر تحديث الموعد.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    deleteAppointment(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر حذف الموعد.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
