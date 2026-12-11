import * as React from "react";
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  Loader2,
  Scissors,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { PageHeader } from "@/components/layout/PageHeader";
import { CurrencyText } from "@/components/ui/CurrencyText";
import { cn, formatNumber, toArabicDigits } from "@/lib/utils";
import type { ReportsSummary } from "@/lib/db/repositories/reports";
import type { SalonSettings, Staff } from "@/types/database";

type PresetRange = "today" | "week" | "month" | "custom";

function computePresetDates(todayIso: string, preset: Exclude<PresetRange, "custom">) {
  const [y, m, d] = todayIso.split("-").map(Number);
  if (preset === "today") {
    return { from: todayIso, to: todayIso };
  }
  if (preset === "week") {
    const dt = new Date(Date.UTC(y, m - 1, d));
    const dayOfWeek = dt.getUTCDay();
    const start = new Date(Date.UTC(y, m - 1, d - dayOfWeek));
    const end = new Date(Date.UTC(y, m - 1, d - dayOfWeek + 6));
    return {
      from: start.toISOString().slice(0, 10),
      to: end.toISOString().slice(0, 10),
    };
  }
  const monthStart = `${y}-${String(m).padStart(2, "0")}-01`;
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const monthEnd = `${y}-${String(m).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { from: monthStart, to: monthEnd };
}

interface ReportsDashboardProps {
  initialSummary: ReportsSummary;
  staff: Staff[];
  settings: SalonSettings;
  today: string;
  initialFrom: string;
  initialTo: string;
}

export function ReportsDashboard({
  initialSummary,
  staff,
  settings,
  today,
  initialFrom,
  initialTo,
}: ReportsDashboardProps) {
  const [preset, setPreset] = React.useState<PresetRange>("month");
  const [fromDate, setFromDate] = React.useState(initialFrom);
  const [toDate, setToDate] = React.useState(initialTo);
  const [staffId, setStaffId] = React.useState("");
  const [summary, setSummary] = React.useState<ReportsSummary>(initialSummary);
  const [loading, setLoading] = React.useState(false);

  const fetchReport = React.useCallback(
    async (from: string, to: string, staffFilter: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ from, to });
        if (staffFilter) params.set("staffId", staffFilter);
        const res = await fetch(`/api/reports?${params.toString()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setSummary(data.summary);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handlePresetClick = (nextPreset: Exclude<PresetRange, "custom">) => {
    setPreset(nextPreset);
    const range = computePresetDates(today, nextPreset);
    setFromDate(range.from);
    setToDate(range.to);
    void fetchReport(range.from, range.to, staffId);
  };

  const handleCustomDatesChange = (nextFrom: string, nextTo: string) => {
    setPreset("custom");
    setFromDate(nextFrom);
    setToDate(nextTo);
    if (nextFrom && nextTo && nextTo >= nextFrom) {
      void fetchReport(nextFrom, nextTo, staffId);
    }
  };

  const handleStaffChange = (nextStaffId: string) => {
    setStaffId(nextStaffId);
    void fetchReport(fromDate, toDate, nextStaffId);
  };

  const exportParams = new URLSearchParams({
    from: fromDate,
    to: toDate,
    ...(staffId ? { staffId } : {}),
  }).toString();

  return (
    <div className="space-y-6">
      <PageHeader
        title="التقارير والإحصائيات"
        subtitle="تحليل الإيرادات (من المواعيد المكتملة فقط) وأداء الموظفين والخدمات"
        actions={
          <>
            <a
              href={`/api/reports/export?${exportParams}&format=csv`}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-champagne bg-white px-4 py-2 text-xs font-semibold text-espresso transition-colors hover:bg-ivory-soft sm:text-sm"
            >
              <Download className="size-4 text-gold" />
              <span>تصدير CSV</span>
            </a>
            <a
              href={`/api/reports/export?${exportParams}&format=excel`}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-bronze px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-bronze-hover sm:text-sm"
            >
              <FileSpreadsheet className="size-4" />
              <span>تصدير Excel</span>
            </a>
          </>
        }
      />

      {/* Filter Card */}
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "today", label: "اليوم" },
                { id: "week", label: "هذا الأسبوع" },
                { id: "month", label: "هذا الشهر" },
                { id: "custom", label: "فترة مخصصة" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === "custom") {
                    setPreset("custom");
                  } else {
                    handlePresetClick(item.id);
                  }
                }}
                className={cn(
                  "min-h-10 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
                  preset === item.id
                    ? "bg-ivory-active text-bronze shadow-[inset_0_0_0_1px_rgba(167,122,67,0.3)]"
                    : "bg-ivory-soft text-taupe-ink hover:text-espresso"
                )}
              >
                {item.label}
              </button>
            ))}

            {loading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-taupe-ink ms-auto">
                <Loader2 className="size-3.5 animate-spin text-gold" />
                <span>جاري التحديث...</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="report-from">من تاريخ</Label>
              <Input
                id="report-from"
                type="date"
                value={fromDate}
                onChange={(e) =>
                  handleCustomDatesChange(e.target.value, toDate)
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="report-to">إلى تاريخ</Label>
              <Input
                id="report-to"
                type="date"
                min={fromDate}
                value={toDate}
                onChange={(e) =>
                  handleCustomDatesChange(fromDate, e.target.value)
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="report-staff">تصفية حسب الموظف</Label>
              <Select
                id="report-staff"
                value={staffId}
                onChange={(e) => handleStaffChange(e.target.value)}
              >
                <option value="">جميع الموظفين</option>
                {staff.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name}
                    {!m.is_active ? " (غير نشط)" : ""}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        <Card>
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-[11px] font-medium text-taupe-ink">
              إجمالي المواعيد
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="font-brand text-2xl font-bold tabular-nums text-espresso">
              {formatNumber(summary.totalAppointments)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-[11px] font-medium text-taupe-ink">
              المكتملة
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="font-brand text-2xl font-bold tabular-nums text-emerald-800">
              {formatNumber(summary.completedAppointments)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-[11px] font-medium text-taupe-ink">
              الملغاة / عدم الحضور
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="font-brand text-2xl font-bold tabular-nums text-red-800">
              {formatNumber(summary.cancelledAppointments)} /{" "}
              {formatNumber(summary.noShowAppointments)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-[11px] font-medium text-taupe-ink">
              الإيرادات المحققة
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-lg font-bold text-bronze sm:text-xl">
              <CurrencyText
                amount={summary.totalRevenue}
                symbol={settings.currency_symbol}
              />
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-[11px] font-medium text-taupe-ink">
              إجمالي الخصومات
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-lg font-bold text-espresso sm:text-xl">
              <CurrencyText
                amount={summary.totalDiscounts}
                symbol={settings.currency_symbol}
              />
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-[11px] font-medium text-taupe-ink">
              عملاء جدد
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="font-brand text-2xl font-bold tabular-nums text-espresso">
              {formatNumber(summary.newClientsCount)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Top Services */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Scissors className="size-4 text-gold" />
              <span>الخدمات الأكثر طلباً</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {summary.topServices.length === 0 ? (
              <p className="rounded-xl bg-ivory-soft p-6 text-center text-xs text-taupe-ink">
                لا توجد خدمات مسجلة في هذه الفترة.
              </p>
            ) : (
              <div className="space-y-2.5">
                {summary.topServices.map((item) => (
                  <div
                    key={item.service_name}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-ivory/40 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-bold text-espresso">
                        {item.service_name}
                      </p>
                      <p className="font-brand text-xs tabular-nums text-taupe-ink">
                        عدد الحجوزات: {formatNumber(item.bookings_count)}
                      </p>
                    </div>
                    <p className="font-bold text-bronze">
                      <CurrencyText
                        amount={item.revenue}
                        symbol={settings.currency_symbol}
                      />
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Staff Statistics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4 text-gold" />
              <span>إحصائيات الموظفين</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {summary.staffBreakdown.length === 0 ? (
              <p className="rounded-xl bg-ivory-soft p-6 text-center text-xs text-taupe-ink">
                لا توجد بيانات موظفات في هذه الفترة.
              </p>
            ) : (
              <div className="space-y-2.5">
                {summary.staffBreakdown.map((item) => (
                  <div
                    key={item.staff_id}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="size-3 rounded-full"
                          style={{ backgroundColor: item.calendar_color }}
                        />
                        <span className="font-bold text-espresso">
                          {item.staff_name}
                        </span>
                      </div>
                      <p className="font-brand text-xs tabular-nums text-taupe-ink">
                        الإجمالي: {toArabicDigits(item.total_appointments)} •
                        مكتملة: {toArabicDigits(item.completed_appointments)} •
                        ملغاة: {toArabicDigits(item.cancelled_appointments)} •
                        عدم حضور: {toArabicDigits(item.no_show_appointments)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-bronze">
                      <BarChart3 className="size-4 text-gold" aria-hidden="true" />
                      <span>
                        <CurrencyText
                          amount={item.revenue}
                          symbol={settings.currency_symbol}
                        />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
