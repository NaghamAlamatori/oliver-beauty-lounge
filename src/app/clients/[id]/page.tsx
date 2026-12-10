import { notFound } from "next/navigation";
import { ClientProfileView } from "@/components/clients/ClientProfileView";
import { listAppointments } from "@/lib/db/repositories/appointments";
import {
  getClientById,
  getClientProfileStats,
} from "@/lib/db/repositories/clients";
import { getSalonSettings } from "@/lib/db/repositories/settings";

export const dynamic = "force-dynamic";

export default async function ClientProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = getClientById(id);
  if (!client) {
    notFound();
  }

  const stats = getClientProfileStats(id);
  const appointments = listAppointments({ clientId: id });
  const settings = getSalonSettings();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: settings.timezone,
  }).format(new Date());

  return (
    <ClientProfileView
      initialClient={client}
      stats={stats}
      appointments={appointments}
      settings={settings}
      today={today}
    />
  );
}
