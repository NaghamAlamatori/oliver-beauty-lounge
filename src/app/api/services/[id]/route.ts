import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  getServiceById,
  toggleServiceActive,
  updateService,
} from "@/lib/db/repositories/services";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const service = getServiceById(id);
    if (!service) {
      return NextResponse.json(
        { error: "الخدمة غير موجودة." },
        { status: 404 }
      );
    }
    return NextResponse.json({ service });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر جلب الخدمة.";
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
      const service = toggleServiceActive(id, body.is_active);
      return NextResponse.json({ service });
    }

    const service = updateService(id, body);
    return NextResponse.json({ service });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "بيانات الخدمة غير صالحة." },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "تعذر تحديث الخدمة.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
