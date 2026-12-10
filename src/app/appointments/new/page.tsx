import { AppointmentForm } from "@/components/appointments/AppointmentForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { listServices } from "@/lib/db/repositories/services";
import { getSalonSettings } from "@/lib/db/repositories/settings";
import { listStaff } from "@/lib/db/repositories/staff";

export const dynamic = "force-dynamic";

export default async function NewAppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; time?: string; mode?: string }>;
}) {
  const params = await searchParams;
  const staff = listStaff();
  const services = listServices({ activeOnly: true });
  const settings = getSalonSettings();

  const initialDate =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : undefined;
  const initialTime =
    params.time && /^\d{2}:\d{2}$/.test(params.time) ? params.time : undefined;
  const initialMode = params.mode === "offday" ? "offday" : "appointment";

  return (
    <div>
      <PageHeader
        title="حجز موعد أو يوم عطلة"
        subtitle="أضيفي موعداً جديداً أو سجّلي إجازة للموظفة مع التحقق الفوري من التوفر"
      />
      <AppointmentForm
        staff={staff}
        services={services}
        settings={settings}
        initialDate={initialDate}
        initialTime={initialTime}
        initialMode={initialMode}
      />
    </div>
  );
}
