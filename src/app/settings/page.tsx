import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

export default function SettingsStubPage() {
  return (
    <div>
      <PageHeader
        title="إعدادات الصالون"
        subtitle="سيتم تفعيل الإعدادات العامة والتوقيت والعملة في المرحلة 9"
      />
      <Card>
        <CardContent className="p-6 text-sm text-taupe">
          هذه الصفحة مجهزة ضمن مسارات التطبيق وستُربط بقاعدة البيانات في المرحلة 9.
        </CardContent>
      </Card>
    </div>
  );
}
