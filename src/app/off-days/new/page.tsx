import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

export default function NewOffDayStubPage() {
  return (
    <div>
      <PageHeader
        title="إضافة يوم عطلة"
        subtitle="سيتم تفعيل إدارة الإجازات وكشف التعارضات في المرحلة 4"
      />
      <Card>
        <CardContent className="p-6 text-sm text-taupe">
          هذه الصفحة مجهزة ضمن مسارات التطبيق وستُربط بقاعدة البيانات في المرحلة 4.
        </CardContent>
      </Card>
    </div>
  );
}
