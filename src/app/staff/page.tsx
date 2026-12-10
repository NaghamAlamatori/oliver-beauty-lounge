import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

export default function StaffStubPage() {
  return (
    <div>
      <PageHeader
        title="إدارة الموظفات"
        subtitle="سيتم تفعيل إدارة الموظفات وألوان التقويم في المرحلة 6"
      />
      <Card>
        <CardContent className="p-6 text-sm text-taupe">
          هذه الصفحة مجهزة ضمن مسارات التطبيق وستُربط بقاعدة البيانات في المرحلة 6.
        </CardContent>
      </Card>
    </div>
  );
}
