import { ServicesDirectory } from "@/components/services/ServicesDirectory";
import { listServices } from "@/lib/db/repositories/services";
import { getSalonSettings } from "@/lib/db/repositories/settings";

export const dynamic = "force-dynamic";

export default function ServicesPage() {
  const services = listServices();
  const settings = getSalonSettings();
  return <ServicesDirectory initialServices={services} settings={settings} />;
}
