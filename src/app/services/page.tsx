import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

export default function ServicesStubPage() {
  return (
    <div>
      <PageHeader
        title="إدارة الخدمات"
        subtitle="سيتم تفعيل إدارة الخدمات والأسعار في المرحلة 7"
      />
      <Card>
        <CardContent className="p-6 text-sm text-taupe">
          هذه الصفحة مجهزة ضمن مسارات التطبيق وستُربط بقاعدة البيانات في المرحلة 7.
        </CardContent>
      </Card>
    </div>
  );
}
