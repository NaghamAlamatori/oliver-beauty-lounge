import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  getSalonSettings,
  updateSalonSettings,
} from "@/lib/db/repositories/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = getSalonSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر جلب الإعدادات.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const settings = updateSalonSettings(body);
    return NextResponse.json({ settings });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "الإعدادات المدخلة غير صالحة." },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "تعذر حفظ الإعدادات.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
