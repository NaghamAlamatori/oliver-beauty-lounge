import { notFound } from "next/navigation";
import { AppointmentForm } from "@/components/appointments/AppointmentForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { getAppointmentById } from "@/lib/db/repositories/appointments";
import { listServices } from "@/lib/db/repositories/services";
import { getSalonSettings } from "@/lib/db/repositories/settings";
import { listStaff } from "@/lib/db/repositories/staff";

export const dynamic = "force-dynamic";

export default async function EditAppointmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const appointment = getAppointmentById(id);
  if (!appointment) {
    notFound();
  }

  const staff = listStaff();
  const services = listServices({ activeOnly: true });
  const settings = getSalonSettings();

  return (
    <div>
      <PageHeader
        title="تعديل الموعد"
        subtitle={`تحديث بيانات موعد ${appointment.client?.full_name ?? ""}`}
      />
      <AppointmentForm
        staff={staff}
        services={services}
        settings={settings}
        existingAppointment={appointment}
      />
    </div>
  );
}
