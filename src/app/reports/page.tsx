import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

export default function ReportsStubPage() {
  return (
    <div>
      <PageHeader
        title="التقارير والإحصائيات"
        subtitle="سيتم تفعيل التقارير والتصدير في المرحلة 8"
      />
      <Card>
        <CardContent className="p-6 text-sm text-taupe">
          هذه الصفحة مجهزة ضمن مسارات التطبيق وستُربط بقاعدة البيانات في المرحلة 8.
        </CardContent>
      </Card>
    </div>
  );
}
