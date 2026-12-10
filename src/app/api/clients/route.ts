import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createClient, listClients } from "@/lib/db/repositories/clients";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? "";
    const includeArchived = searchParams.get("includeArchived") === "true";
    const clients = listClients({ query: q, includeArchived });
    return NextResponse.json({ clients });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر تحميل العميلات.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const client = createClient(body);
    return NextResponse.json({ client }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "بيانات العميلة غير صالحة." },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "تعذر حفظ بيانات العميلة.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
