import { StaffDirectory } from "@/components/staff/StaffDirectory";
import { listStaff } from "@/lib/db/repositories/staff";

export const dynamic = "force-dynamic";

export default function StaffPage() {
  const staff = listStaff();
  return <StaffDirectory initialStaff={staff} />;
}
