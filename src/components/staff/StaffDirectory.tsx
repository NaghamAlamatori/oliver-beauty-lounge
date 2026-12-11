import * as React from "react";
import { Link } from "react-router-dom";
import {
  Edit,
  Loader2,
  Mail,
  Phone,
  Plus,
  UserCheck,
  UserX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/layout/PageHeader";
import { useShellContext } from "@/components/layout/ShellContext";
import { DEFAULT_STAFF_PASTEL_COLOR, STAFF_CALENDAR_COLOR_PRESETS } from "@/lib/constants/colors";
import { broadcastSalonChange } from "@/hooks/useSalonRealtime";
import { cn, toArabicDigits } from "@/lib/utils";
import type { Staff } from "@/types/database";

export function StaffDirectory({ initialStaff }: { initialStaff: Staff[] }) {
  const { setStaffLegend } = useShellContext();
  const [staffList, setStaffList] = React.useState<Staff[]>(initialStaff);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingStaff, setEditingStaff] = React.useState<Staff | null>(null);

  const [fullName, setFullName] = React.useState("");
  const [mobileNumber, setMobileNumber] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [dateOfBirth, setDateOfBirth] = React.useState("");
  const [dateOfJoining, setDateOfJoining] = React.useState("");
  const [calendarColor, setCalendarColor] = React.useState(DEFAULT_STAFF_PASTEL_COLOR);
  const [notes, setNotes] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);

  const [saving, setSaving] = React.useState(false);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setStaffLegend(
      staffList.map((s) => ({
        id: s.id,
        full_name: s.full_name,
        calendar_color: s.calendar_color,
        is_active: s.is_active,
      }))
    );
  }, [staffList, setStaffLegend]);

  const openCreateModal = () => {
    setEditingStaff(null);
    setFullName("");
    setMobileNumber("");
    setEmail("");
    setDateOfBirth("");
    setDateOfJoining("");
    setCalendarColor(DEFAULT_STAFF_PASTEL_COLOR);
    setNotes("");
    setIsActive(true);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEditModal = (member: Staff) => {
    setEditingStaff(member);
    setFullName(member.full_name);
    setMobileNumber(member.mobile_number ?? "");
    setEmail(member.email ?? "");
    setDateOfBirth(member.date_of_birth ?? "");
    setDateOfJoining(member.date_of_joining ?? "");
    setCalendarColor(member.calendar_color);
    setNotes(member.notes ?? "");
    setIsActive(member.is_active);
    setFormError(null);
    setDialogOpen(true);
  };

  const reloadStaff = async () => {
    const res = await fetch("/api/staff", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setStaffList(data.staff ?? []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const url = editingStaff
        ? `/api/staff/${editingStaff.id}`
        : "/api/staff";
      const method = editingStaff ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          mobile_number: mobileNumber || null,
          email: email || null,
          date_of_birth: dateOfBirth || null,
          date_of_joining: dateOfJoining || null,
          calendar_color: calendarColor,
          notes: notes || null,
          is_active: isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error ?? "تعذر حفظ بيانات الموظف.");
        return;
      }

      await reloadStaff();
      broadcastSalonChange("staff");
      setDialogOpen(false);
    } catch {
      setFormError("تعذر الاتصال بالخادم.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (member: Staff) => {
    setTogglingId(member.id);
    try {
      const res = await fetch(`/api/staff/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !member.is_active }),
      });
      if (res.ok) {
        await reloadStaff();
        broadcastSalonChange("staff");
      }
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="الموظفون"
        subtitle="إدارة فريق العمل وألوان التقويم والحالة التشغيلية"
        actions={
          <Button type="button" onClick={openCreateModal}>
            <Plus className="size-4" />
            <span>إضافة موظف</span>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-4 sm:p-5">
          {staffList.length === 0 ? (
            <div className="py-12 text-center text-sm text-taupe-ink">
              لا يوجد موظفون مسجلون حالياً.
            </div>
          ) : (
            <>
              {/* Desktop & Tablet Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-separate border-spacing-y-2 text-start text-sm">
                  <thead>
                    <tr className="text-xs font-semibold text-taupe-ink">
                      <th scope="col" className="rounded-s-xl bg-ivory-soft px-4 py-3 text-start">
                        الاسم
                      </th>
                      <th scope="col" className="bg-ivory-soft px-4 py-3 text-start">
                        لون التقويم
                      </th>
                      <th scope="col" className="bg-ivory-soft px-4 py-3 text-start">
                        رقم الهاتف
                      </th>
                      <th scope="col" className="bg-ivory-soft px-4 py-3 text-start">
                        البريد الإلكتروني
                      </th>
                      <th scope="col" className="bg-ivory-soft px-4 py-3 text-start">
                        تاريخ الانضمام
                      </th>
                      <th scope="col" className="bg-ivory-soft px-4 py-3 text-start">
                        الحالة
                      </th>
                      <th scope="col" className="rounded-e-xl bg-ivory-soft px-4 py-3 text-end">
                        الإجراءات
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffList.map((member) => (
                      <tr
                        key={member.id}
                        className="bg-white shadow-[0_1px_4px_rgba(58,42,29,0.05)]"
                      >
                        <td className="rounded-s-xl border-y border-s border-border/70 px-4 py-3.5 font-bold text-espresso">
                          <Link
                            to={`/staff/${member.id}`}
                            className="hover:text-bronze hover:underline"
                          >
                            {member.full_name}
                          </Link>
                        </td>
                        <td className="border-y border-border/70 px-4 py-3.5">
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-taupe-ink">
                            <span
                              className="size-4 rounded-md border border-black/10"
                              style={{ backgroundColor: member.calendar_color }}
                            />
                            <span className="bidi-ltr">
                              {member.calendar_color}
                            </span>
                          </span>
                        </td>
                        <td className="border-y border-border/70 px-4 py-3.5 font-brand tabular-nums text-espresso">
                          {member.mobile_number ? (
                            <span className="bidi-ltr">
                              {toArabicDigits(member.mobile_number)}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="border-y border-border/70 px-4 py-3.5 text-xs text-taupe-ink">
                          {member.email ? (
                            <span className="bidi-ltr">{member.email}</span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="border-y border-border/70 px-4 py-3.5 font-brand text-xs tabular-nums text-espresso">
                          {member.date_of_joining ? (
                            <span className="bidi-ltr">
                              {toArabicDigits(member.date_of_joining)}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="border-y border-border/70 px-4 py-3.5">
                          <Badge
                            variant={member.is_active ? "success" : "neutral"}
                          >
                            {member.is_active ? "نشط" : "غير نشط"}
                          </Badge>
                        </td>
                        <td className="rounded-e-xl border-y border-e border-border/70 px-4 py-3.5 text-end">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to={`/staff/${member.id}`}
                              className="inline-flex min-h-9 items-center rounded-lg bg-ivory-soft px-3 py-1.5 text-xs font-semibold text-espresso hover:bg-ivory-active"
                            >
                              الملف
                            </Link>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openEditModal(member)}
                            >
                              <Edit className="size-3.5 text-gold" />
                              <span>تعديل</span>
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              disabled={togglingId === member.id}
                              onClick={() => handleToggleActive(member)}
                            >
                              {member.is_active ? (
                                <>
                                  <UserX className="size-3.5 text-taupe-ink" />
                                  <span>إيقاف</span>
                                </>
                              ) : (
                                <>
                                  <UserCheck className="size-3.5 text-emerald-700" />
                                  <span>تفعيل</span>
                                </>
                              )}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 md:hidden">
                {staffList.map((member) => (
                  <div
                    key={member.id}
                    className="rounded-2xl border border-border bg-white p-4 shadow-xs"
                    style={{
                      borderInlineStartWidth: "4px",
                      borderInlineStartColor: member.calendar_color,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <Link
                          to={`/staff/${member.id}`}
                          className="text-sm font-bold text-espresso hover:text-bronze"
                        >
                          {member.full_name}
                        </Link>
                        {member.mobile_number && (
                          <p className="flex items-center gap-1.5 text-xs text-espresso">
                            <Phone className="size-3.5 text-gold" />
                            <span className="bidi-ltr">
                              {member.mobile_number}
                            </span>
                          </p>
                        )}
                        {member.email && (
                          <p className="flex items-center gap-1.5 text-xs text-taupe-ink">
                            <Mail className="size-3.5" />
                            <span className="bidi-ltr">{member.email}</span>
                          </p>
                        )}
                      </div>
                      <Badge variant={member.is_active ? "success" : "neutral"}>
                        {member.is_active ? "نشط" : "غير نشط"}
                      </Badge>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                      <Link
                        to={`/staff/${member.id}`}
                        className="inline-flex min-h-9 flex-1 items-center justify-center rounded-xl bg-ivory-soft px-3 py-1.5 text-xs font-semibold text-espresso"
                      >
                        عرض الملف
                      </Link>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => openEditModal(member)}
                      >
                        تعديل
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={togglingId === member.id}
                        onClick={() => handleToggleActive(member)}
                      >
                        {member.is_active ? "إيقاف" : "تفعيل"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Staff Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingStaff ? "تعديل بيانات الموظف" : "إضافة موظف جديد"}
        description="تُحدَّث ألوان التقويم مباشرة على جدول المواعيد عند الحفظ."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="staff-full-name">الاسم الكامل *</Label>
            <Input
              id="staff-full-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="مثال: سارة العتيبي"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="staff-mobile">رقم الجوال</Label>
              <Input
                id="staff-mobile"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="0551001001"
                dir="ltr"
                className="text-end"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="staff-email">البريد الإلكتروني</Label>
              <Input
                id="staff-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@oliverlounge.sa"
                dir="ltr"
                className="text-end"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="staff-dob">تاريخ الميلاد</Label>
              <Input
                id="staff-dob"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="staff-joining">تاريخ الانضمام</Label>
              <Input
                id="staff-joining"
                type="date"
                value={dateOfJoining}
                onChange={(e) => setDateOfJoining(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>لون التقويم المخصص</Label>
            <div className="flex flex-wrap items-center gap-2">
              {STAFF_CALENDAR_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => setCalendarColor(preset.hex)}
                  title={preset.name}
                  className={cn(
                    "size-9 rounded-xl border-2 transition-transform cursor-pointer",
                    calendarColor.toUpperCase() === preset.hex.toUpperCase()
                      ? "scale-110 border-espresso shadow-sm"
                      : "border-transparent opacity-85 hover:opacity-100"
                  )}
                  style={{ backgroundColor: preset.hex }}
                  aria-label={preset.name}
                />
              ))}
              <input
                type="color"
                value={calendarColor}
                onChange={(e) => setCalendarColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded-lg border border-border bg-white p-0.5"
                aria-label="اختيار لون مخصص"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="staff-notes">ملاحظات</Label>
            <Textarea
              id="staff-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="التخصص أو ملاحظات إدارية..."
            />
          </div>

          <label className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-espresso cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-4 accent-bronze rounded"
            />
            <span>الموظف نشط ومتاح للحجوزات الجديدة</span>
          </label>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900"
            >
              {formError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDialogOpen(false)}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="size-4 animate-spin" />}
              <span>{editingStaff ? "حفظ التعديلات" : "إضافة الموظف"}</span>
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
