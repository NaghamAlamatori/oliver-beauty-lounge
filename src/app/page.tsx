import Link from "next/link";
import { CalendarDays, CalendarOff, Plus, Users, Scissors } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default function HomePage() {
  const dbReady = isSupabaseConfigured();
  const todayLabel = new Intl.DateTimeFormat("ar-SA", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-6">
      <PageHeader
        title="OLIVER • لوحة المواعيد"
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
              حالة التأسيس (المرحلة 0)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-espresso">جاهز للعمل</p>
            <p className="mt-1 text-xs text-gold">RTL • Cairo • تصميم OLIVER</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-taupe">
              اتصال قاعدة البيانات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={dbReady ? "success" : "gold"}>
              {dbReady ? "متصل بـ Supabase" : "بانتظار إعداد المرحلة 1"}
            </Badge>
            <p className="mt-2 text-xs text-taupe">
              وصول خادمي آمن بدون كشف المفاتيح
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-taupe">
              إدارة العميلات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href="/clients"
              className="inline-flex items-center gap-2 text-sm font-bold text-bronze hover:underline"
            >
              <Users className="size-4" />
              <span>الانتقال إلى دليل العميلات</span>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-taupe">
              الخدمات والطاقم
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-bold text-bronze hover:underline"
            >
              <Scissors className="size-4" />
              <span>إدارة الخدمات</span>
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
            <Badge variant="default">المرحلة 2 قادمة</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-taupe">
          <p>
            تم تجهيز البنية الأساسية لتطبيق{" "}
            <span className="font-semibold text-espresso">
              OLIVER BEAUTY LOUNGE
            </span>{" "}
            بالكامل باللغة العربية واتجاه RTL مع لوحة ألوان العلامة التجارية
            والتنقل المتجاوب.
          </p>
          <p>
            في المرحلتين التاليتين سيتم تفعيل جداول Supabase وربط التقويم
            التفاعلي (FullCalendar) بعرض الأسبوع واليوم والشهر.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
