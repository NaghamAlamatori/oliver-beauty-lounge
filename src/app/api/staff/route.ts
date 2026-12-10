import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createStaff, listStaff } from "@/lib/db/repositories/staff";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const staff = listStaff();
    return NextResponse.json({ staff });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر تحميل قائمة الموظفات.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const staff = createStaff(body);
    return NextResponse.json({ staff }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "بيانات الموظفة غير صالحة." },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "تعذر إضافة الموظفة.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
