import Link from "next/link";
import { CalendarDays, CalendarOff, Plus, Users, Scissors } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isDatabaseReady } from "@/lib/db";
import { getSalonSettings } from "@/lib/db/repositories/settings";
import { getDashboardStats } from "@/lib/db/repositories/appointments";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const dbReady = isDatabaseReady();
  const settings = getSalonSettings();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: settings.timezone,
  }).format(new Date());
  const stats = getDashboardStats(today);

  const todayLabel = new Intl.DateTimeFormat("ar-SA", {
    timeZone: settings.timezone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${settings.lounge_name} • لوحة المواعيد`}
        subtitle={todayLabel}
        actions={
          <>
            <Link
              href="/off-days/new"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-champagne bg-white px-4 py-2 text-sm font-semibold text-espresso transition-colors hover:bg-ivory-soft"
            >
              <CalendarOff className="size-4 text-taupe" />
              <span>إضافة يوم عطلة</span>
            </Link>
            <Link
              href="/appointments/new"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-bronze px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-bronze-hover"
            >
              <Plus className="size-4" />
              <span>موعد جديد</span>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-taupe">
              مواعيد اليوم
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-espresso">
              {stats.todayAppointmentsCount}
            </p>
            <p className="mt-1 text-xs text-gold">
              قاعدة البيانات: {dbReady ? "متصلة (SQLite)" : "غير مهيأة"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-taupe">
              عميلات جدد هذا الأسبوع
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-espresso">
              {stats.newClientsThisWeek}
            </p>
            <Link
              href="/clients"
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-gold hover:underline"
            >
              <Users className="size-3.5" />
              <span>عرض دليل العميلات</span>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-taupe">
              الإيرادات المتوقعة اليوم
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-espresso">
              {formatCurrency(stats.expectedTodayRevenue, settings.currency_symbol)}
            </p>
            <p className="mt-1 text-xs text-taupe">بعد الخصومات</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-taupe">
              الموظفات بإجازة اليوم
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-espresso">
              {stats.staffOffTodayCount}
            </p>
            <Link
              href="/services"
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-gold hover:underline"
            >
              <Scissors className="size-3.5" />
              <span>الخدمات والطاقم</span>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarDays className="size-5 text-gold" />
              <span>التقويم الرئيسي</span>
            </CardTitle>
            <Badge variant={dbReady ? "success" : "gold"}>
              {dbReady ? "المرحلة 1 مكتملة • SQLite" : "قيد التجهيز"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-taupe">
          <p>
            تم ربط قاعدة بيانات SQLite بنجاح عبر طبقة خادمية آمنة مع القيود
            والفهارس ومنع تعارض المواعيد. جاري الانتقال إلى المرحلة 2 لتركيب
            التقويم التفاعلي الكامل (FullCalendar).
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
