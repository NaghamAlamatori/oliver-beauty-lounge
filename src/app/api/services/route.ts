import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createService, listServices } from "@/lib/db/repositories/services";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? undefined;
    const activeOnly = searchParams.get("activeOnly") === "true";
    const services = listServices({ query: q, activeOnly });
    return NextResponse.json({ services });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر تحميل قائمة الخدمات.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const service = createService(body);
    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "بيانات الخدمة غير صالحة." },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "تعذر إضافة الخدمة.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
