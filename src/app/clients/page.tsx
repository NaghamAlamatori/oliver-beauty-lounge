import { ClientsDirectory } from "@/components/clients/ClientsDirectory";
import { listClients } from "@/lib/db/repositories/clients";

export const dynamic = "force-dynamic";

export default function ClientsPage() {
  const initialClients = listClients({ includeArchived: false });
  return <ClientsDirectory initialClients={initialClients} />;
}
