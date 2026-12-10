import { NextResponse } from "next/server";
import { searchClients } from "@/lib/db/repositories/clients";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? "";
    const clients = searchClients(q, 12);
    return NextResponse.json({ clients });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر البحث عن العميلات.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
