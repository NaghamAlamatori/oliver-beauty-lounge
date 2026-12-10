import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

export default function ClientsStubPage() {
  return (
    <div>
      <PageHeader
        title="دليل العميلات"
        subtitle="سيتم تفعيل دليل العميلات والبحث الفوري في المرحلة 5"
      />
      <Card>
        <CardContent className="p-6 text-sm text-taupe">
          هذه الصفحة مجهزة ضمن مسارات التطبيق وستُربط بقاعدة البيانات في المرحلة 5.
        </CardContent>
      </Card>
    </div>
  );
}
