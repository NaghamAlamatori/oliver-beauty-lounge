import { listAppointments } from "@/lib/db/repositories/appointments";
import { getSalonSettings } from "@/lib/db/repositories/settings";
import type { AppointmentStatus } from "@/types/database";

export const dynamic = "force-dynamic";

const STATUS_AR: Record<AppointmentStatus, string> = {
  scheduled: "مجدول",
  completed: "مكتمل",
  cancelled: "ملغي",
  no_show: "لم تحضر",
};

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeXml(value: string | number | null | undefined): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const settings = getSalonSettings();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: settings.timezone,
  }).format(new Date());

  const fromDate = searchParams.get("from") || today;
  const toDate = searchParams.get("to") || today;
  const staffId = searchParams.get("staffId") || undefined;
  const format = searchParams.get("format") === "excel" ? "excel" : "csv";

  const appointments = listAppointments({ fromDate, toDate, staffId });

  const headers = [
    "التاريخ",
    "من",
    "إلى",
    "العميلة",
    "رقم الجوال",
    "الموظفة",
    "الخدمات",
    `السعر الإجمالي (${settings.currency_symbol})`,
    `الخصم (${settings.currency_symbol})`,
    `السعر النهائي (${settings.currency_symbol})`,
    "الحالة",
    "ملاحظات",
  ];

  const rows = appointments.map((a) => [
    a.appointment_date,
    a.start_time,
    a.end_time,
    a.client?.full_name ?? "",
    a.client?.mobile_number ?? "",
    a.staff?.full_name ?? "",
    a.services.map((s) => s.service_name_snapshot).join(" + "),
    a.total_price,
    a.discount,
    a.status === "cancelled" ? 0 : a.final_price,
    STATUS_AR[a.status],
    a.notes ?? "",
  ]);

  if (format === "excel") {
    const xmlRows = [headers, ...rows]
      .map(
        (cols, rowIdx) =>
          `<Row>${cols
            .map((cell) => {
              const isNum =
                rowIdx > 0 && typeof cell === "number" && Number.isFinite(cell);
              return `<Cell><Data ss:Type="${isNum ? "Number" : "String"}">${escapeXml(cell)}</Data></Cell>`;
            })
            .join("")}</Row>`
      )
      .join("");

    const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="تقرير المواعيد" ss:RightToLeft="1">
  <Table>${xmlRows}</Table>
 </Worksheet>
</Workbook>`;

    return new Response(workbookXml, {
      headers: {
        "Content-Type": "application/vnd.ms-excel; charset=utf-8",
        "Content-Disposition": `attachment; filename="oliver-report-${fromDate}-to-${toDate}.xls"`,
      },
    });
  }

  const csvLines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ].join("\r\n");

  // Prefix UTF-8 BOM so Excel opens Arabic CSV cleanly
  const csvWithBom = `\uFEFF${csvLines}`;

  return new Response(csvWithBom, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="oliver-report-${fromDate}-to-${toDate}.csv"`,
    },
  });
}
