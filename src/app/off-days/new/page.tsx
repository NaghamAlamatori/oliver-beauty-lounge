import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { OffDayForm } from "@/components/off-days/OffDayForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { listOffDays } from "@/lib/db/repositories/offDays";
import { listStaff } from "@/lib/db/repositories/staff";

export const dynamic = "force-dynamic";

export default async function NewOffDayPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const params = await searchParams;
  const staff = listStaff();
  const offDays = listOffDays();
  const initialDate =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title="إدارة أيام العطلة"
        subtitle="تسجيل إجازة ليوم واحد أو عدة أيام مع التحقق التلقائي من المواعيد المتأثرة"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <OffDayForm staff={staff} initialDate={initialDate} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">الإجازات المسجلة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {offDays.length === 0 ? (
              <p className="text-xs text-taupe">لا توجد إجازات مسجلة حالياً.</p>
            ) : (
              offDays.slice(0, 12).map((off) => (
                <Link
                  key={off.id}
                  href={`/off-days/${off.id}/edit`}
                  className="block rounded-xl border border-border bg-ivory/60 p-3 text-xs transition-colors hover:bg-ivory-soft"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-espresso">
                      {off.staff?.full_name}
                    </span>
                    <Badge variant="neutral">يوم عطلة</Badge>
                  </div>
                  <p className="mt-1 text-taupe bidi-ltr">
                    {off.start_date} → {off.end_date}
                  </p>
                  {off.notes && (
                    <p className="mt-1 truncate text-espresso/80">
                      {off.notes}
                    </p>
                  )}
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
