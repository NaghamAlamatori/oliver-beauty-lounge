import * as React from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Loader2,
  Mail,
  Phone,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/layout/PageHeader";
import { broadcastSalonChange, useSalonRealtime } from "@/hooks/useSalonRealtime";
import { toArabicDigits } from "@/lib/utils";
import type { ClientWithSummary } from "@/lib/db/repositories/clients";

interface ClientsDirectoryProps {
  initialClients: ClientWithSummary[];
}

export function ClientsDirectory({ initialClients }: ClientsDirectoryProps) {
  const [clients, setClients] =
    React.useState<ClientWithSummary[]>(initialClients);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [includeArchived, setIncludeArchived] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // Add client modal state
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [fullName, setFullName] = React.useState("");
  const [mobileNumber, setMobileNumber] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [dateOfBirth, setDateOfBirth] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const loadClients = React.useCallback(
    async (q: string, archived: boolean) => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        if (archived) params.set("includeArchived", "true");
        const res = await fetch(`/api/clients?${params.toString()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMessage(data.error ?? "تعذر تحميل قائمة العملاء.");
          return;
        }
        setClients(data.clients ?? []);
      } catch {
        setErrorMessage("حدث خطأ أثناء تحميل بيانات العملاء.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const isFirstRender = React.useRef(true);
  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      void loadClients(searchQuery, includeArchived);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, includeArchived, loadClients]);

  useSalonRealtime(() => {
    void loadClients(searchQuery, includeArchived);
  });

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          mobile_number: mobileNumber,
          email: email || null,
          date_of_birth: dateOfBirth || null,
          notes: notes || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error ?? "تعذر إضافة العميل.");
        return;
      }

      broadcastSalonChange("clients");
      setDialogOpen(false);
      setFullName("");
      setMobileNumber("");
      setEmail("");
      setDateOfBirth("");
      setNotes("");
      await loadClients(searchQuery, includeArchived);
    } catch {
      setFormError("تعذر الاتصال بالخادم.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="العملاء"
        subtitle="دليل العملاء وسجل الزيارات والبحث الفوري"
        actions={
          <Button type="button" onClick={() => setDialogOpen(true)}>
            <UserPlus className="size-4" />
            <span>إضافة عميل</span>
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5">
          {/* Search & Filter Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2 text-taupe-ink" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث بالاسم أو رقم الهاتف أو البريد..."
                className="ps-10 pe-9"
                aria-label="بحث في العملاء"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute top-1/2 end-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-taupe-ink hover:bg-ivory-soft cursor-pointer"
                  aria-label="مسح البحث"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <label className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-taupe-ink cursor-pointer">
              <input
                type="checkbox"
                checked={includeArchived}
                onChange={(e) => setIncludeArchived(e.target.checked)}
                className="size-4 accent-bronze rounded"
              />
              <span>عرض العملاء المؤرشفين</span>
            </label>
          </div>

          {/* Loading / Error / Empty */}
          {loading && (
            <div className="flex items-center gap-2 rounded-xl bg-ivory-soft px-4 py-3 text-xs font-medium text-taupe-ink">
              <Loader2 className="size-4 animate-spin text-gold" />
              <span>جاري تحديث قائمة العملاء...</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900"
            >
              <AlertCircle className="size-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {!loading && !errorMessage && clients.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-champagne bg-ivory/40 px-4 py-12 text-center">
              <Users className="size-8 text-taupe-ink" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-espresso">
                  لا يوجد عملاء مطابقون
                </p>
                <p className="text-xs text-taupe-ink">
                  {searchQuery
                    ? "يمكن تجربة البحث باسم أو رقم هاتف آخر، أو إضافة عميل جديد."
                    : "البدء بإضافة أول عميل إلى دليل الصالون."}
                </p>
              </div>
              <Button type="button" size="sm" onClick={() => setDialogOpen(true)}>
                <Plus className="size-4" />
                <span>إضافة عميل</span>
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop & Tablet Table (>= 768px) */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-separate border-spacing-y-2 text-start text-sm">
                  <thead>
                    <tr className="text-xs font-semibold text-taupe-ink">
                      <th scope="col" className="rounded-s-xl bg-ivory-soft px-4 py-3 text-start">
                        الاسم
                      </th>
                      <th scope="col" className="bg-ivory-soft px-4 py-3 text-start">
                        رقم الهاتف
                      </th>
                      <th scope="col" className="bg-ivory-soft px-4 py-3 text-start">
                        البريد الإلكتروني
                      </th>
                      <th scope="col" className="bg-ivory-soft px-4 py-3 text-start">
                        تاريخ الميلاد
                      </th>
                      <th scope="col" className="bg-ivory-soft px-4 py-3 text-start">
                        آخر زيارة
                      </th>
                      <th scope="col" className="bg-ivory-soft px-4 py-3 text-start">
                        ملاحظات
                      </th>
                      <th scope="col" className="rounded-e-xl bg-ivory-soft px-4 py-3 text-end">
                        الملف
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {clients.map((client) => (
                      <tr
                        key={client.id}
                        className="rounded-xl bg-white shadow-[0_1px_4px_rgba(58,42,29,0.05)] transition-colors hover:bg-ivory/60"
                      >
                        <td className="rounded-s-xl border-y border-s border-border/70 px-4 py-3.5 font-bold text-espresso">
                          <div className="flex items-center gap-2">
                            <Link
                              to={`/clients/${client.id}`}
                              className="hover:text-bronze hover:underline"
                            >
                              {client.full_name}
                            </Link>
                            {client.is_archived && (
                              <Badge variant="neutral">مؤرشف</Badge>
                            )}
                          </div>
                        </td>
                        <td className="border-y border-border/70 px-4 py-3.5 font-brand tabular-nums text-espresso">
                          <span className="bidi-ltr">
                            {toArabicDigits(client.mobile_number)}
                          </span>
                        </td>
                        <td className="border-y border-border/70 px-4 py-3.5 text-xs text-taupe-ink">
                          {client.email ? (
                            <span className="bidi-ltr">{client.email}</span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="border-y border-border/70 px-4 py-3.5 font-brand text-xs tabular-nums text-espresso">
                          {client.date_of_birth ? (
                            <span className="bidi-ltr">
                              {toArabicDigits(client.date_of_birth)}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="border-y border-border/70 px-4 py-3.5 font-brand text-xs tabular-nums text-espresso">
                          {client.last_visit ? (
                            <span className="bidi-ltr">
                              {toArabicDigits(client.last_visit)}
                            </span>
                          ) : (
                            "لا توجد زيارات"
                          )}
                        </td>
                        <td className="max-w-[200px] truncate border-y border-border/70 px-4 py-3.5 text-xs text-taupe-ink">
                          {client.notes || "—"}
                        </td>
                        <td className="rounded-e-xl border-y border-e border-border/70 px-4 py-3.5 text-end">
                          <Link
                            to={`/clients/${client.id}`}
                            className="inline-flex min-h-9 items-center rounded-lg bg-ivory-active px-3 py-1.5 text-xs font-semibold text-bronze hover:bg-champagne/60"
                          >
                            عرض الملف
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards (< 768px) */}
              <div className="space-y-3 md:hidden">
                {clients.map((client) => (
                  <Link
                    key={client.id}
                    to={`/clients/${client.id}`}
                    className="block rounded-2xl border border-border bg-white p-4 shadow-xs transition-colors hover:bg-ivory-soft/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-espresso">
                            {client.full_name}
                          </h3>
                          {client.is_archived && (
                            <Badge variant="neutral">مؤرشف</Badge>
                          )}
                        </div>
                        <p className="flex items-center gap-1.5 font-brand text-xs tabular-nums text-espresso">
                          <Phone className="size-3.5 text-gold" aria-hidden="true" />
                          <span className="bidi-ltr">
                            {toArabicDigits(client.mobile_number)}
                          </span>
                        </p>
                        {client.email && (
                          <p className="flex items-center gap-1.5 text-xs text-taupe-ink">
                            <Mail className="size-3.5 text-taupe-ink" aria-hidden="true" />
                            <span className="bidi-ltr">{client.email}</span>
                          </p>
                        )}
                      </div>
                      <Badge variant="default" className="font-brand tabular-nums">
                        {toArabicDigits(client.total_appointments)} مواعيد
                      </Badge>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-[11px] text-taupe-ink">
                      <span>
                        آخر زيارة:{" "}
                        <span className="font-semibold text-espresso bidi-ltr">
                          {client.last_visit ?? "—"}
                        </span>
                      </span>
                      {client.date_of_birth && (
                        <span>
                          الميلاد:{" "}
                          <span className="bidi-ltr">
                            {client.date_of_birth}
                          </span>
                        </span>
                      )}
                    </div>
                    {client.notes && (
                      <p className="mt-2 truncate rounded-lg bg-ivory-soft px-2.5 py-1.5 text-[11px] text-espresso">
                        {client.notes}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Add Client Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="إضافة عميل جديد"
        description="يمنع النظام تسجيل رقم جوال مكرر لتفادي ازدواج ملفات العملاء."
      >
        <form onSubmit={handleCreateClient} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="dir-client-name">الاسم الكامل *</Label>
            <Input
              id="dir-client-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="مثال: ليان أحمد"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dir-client-mobile">رقم الجوال *</Label>
            <Input
              id="dir-client-mobile"
              required
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="0551234567"
              dir="ltr"
              className="text-end"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="dir-client-email">البريد الإلكتروني</Label>
              <Input
                id="dir-client-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@email.com"
                dir="ltr"
                className="text-end"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dir-client-dob">تاريخ الميلاد</Label>
              <Input
                id="dir-client-dob"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dir-client-notes">ملاحظات</Label>
            <Textarea
              id="dir-client-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="تفضيلات أو ملاحظات خاصة..."
            />
          </div>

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
              <span>حفظ العميل</span>
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
