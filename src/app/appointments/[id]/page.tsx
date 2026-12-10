import { notFound } from "next/navigation";
import { AppointmentDetailsView } from "@/components/appointments/AppointmentDetailsView";
import { getAppointmentById } from "@/lib/db/repositories/appointments";
import { getSalonSettings } from "@/lib/db/repositories/settings";

export const dynamic = "force-dynamic";

export default async function AppointmentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const appointment = getAppointmentById(id);
  if (!appointment) {
    notFound();
  }
  const settings = getSalonSettings();

  return (
    <AppointmentDetailsView appointment={appointment} settings={settings} />
  );
}
