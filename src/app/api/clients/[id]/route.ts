import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  archiveClient,
  getClientById,
  getClientProfileStats,
  updateClient,
} from "@/lib/db/repositories/clients";
import { listAppointments } from "@/lib/db/repositories/appointments";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const client = getClientById(id);
    if (!client) {
      return NextResponse.json(
        { error: "ملف العميلة غير موجود." },
        { status: 404 }
      );
    }
    const stats = getClientProfileStats(id);
    const appointments = listAppointments({ clientId: id });
    return NextResponse.json({ client, stats, appointments });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر جلب ملف العميلة.";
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
      typeof body.is_archived === "boolean" &&
      Object.keys(body).length === 1
    ) {
      const client = archiveClient(id, body.is_archived);
      return NextResponse.json({ client });
    }

    const client = updateClient(id, body);
    return NextResponse.json({ client });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "بيانات العميلة غير صالحة." },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "تعذر تحديث ملف العميلة.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
