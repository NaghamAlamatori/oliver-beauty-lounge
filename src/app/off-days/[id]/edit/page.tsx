import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { OffDayForm } from "@/components/off-days/OffDayForm";
import { getOffDayById } from "@/lib/db/repositories/offDays";
import { listStaff } from "@/lib/db/repositories/staff";

export const dynamic = "force-dynamic";

export default async function EditOffDayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const offDay = getOffDayById(id);
  if (!offDay) {
    notFound();
  }
  const staff = listStaff();

  return (
    <div>
      <PageHeader
        title="تعديل يوم عطلة"
        subtitle={`إجازة ${offDay.staff?.full_name ?? ""}`}
      />
      <div className="max-w-2xl">
        <OffDayForm staff={staff} existingOffDay={offDay} />
      </div>
    </div>
  );
}
