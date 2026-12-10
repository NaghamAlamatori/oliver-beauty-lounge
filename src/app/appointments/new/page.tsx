import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

export default function NewAppointmentStubPage() {
  return (
    <div>
      <PageHeader
        title="إضافة موعد جديد"
        subtitle="سيتم تفعيل نموذج المواعيد المتكامل في المرحلة 3"
      />
      <Card>
        <CardContent className="p-6 text-sm text-taupe">
          هذه الصفحة مجهزة ضمن مسارات التطبيق وستُربط بقاعدة البيانات في المرحلة 3.
        </CardContent>
      </Card>
    </div>
  );
}
