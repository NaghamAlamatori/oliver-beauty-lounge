import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  deleteOffDay,
  getOffDayById,
  OffDayConflictError,
  updateOffDay,
} from "@/lib/db/repositories/offDays";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const offDay = getOffDayById(id);
    if (!offDay) {
      return NextResponse.json(
        { error: "سجل الإجازة غير موجود." },
        { status: 404 }
      );
    }
    return NextResponse.json({ offDay });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر جلب يوم العطلة.";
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
    const offDay = updateOffDay(id, body);
    return NextResponse.json({ offDay });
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
      error instanceof Error ? error.message : "تعذر تحديث يوم العطلة.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    deleteOffDay(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر حذف يوم العطلة.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
