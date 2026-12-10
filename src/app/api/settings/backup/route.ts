import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  createSqliteSnapshotBackup,
  exportFullBackupJson,
} from "@/lib/db/repositories/settings";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") === "sqlite" ? "sqlite" : "json";
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (type === "sqlite") {
    const tmpFile = path.join(
      os.tmpdir(),
      `oliver-backup-${Date.now()}.db`
    );
    try {
      createSqliteSnapshotBackup(tmpFile);
      const buffer = fs.readFileSync(tmpFile);
      return new Response(buffer, {
        headers: {
          "Content-Type": "application/x-sqlite3",
          "Content-Disposition": `attachment; filename="oliver-beauty-lounge-${dateStamp}.db"`,
        },
      });
    } finally {
      fs.rmSync(tmpFile, { force: true });
    }
  }

  const backup = exportFullBackupJson();
  return new NextResponse(JSON.stringify(backup, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="oliver-backup-${dateStamp}.json"`,
    },
  });
}
