"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  DatabaseBackup,
  Download,
  Loader2,
  Palette,
  Save,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { PageHeader } from "@/components/layout/PageHeader";
import { STAFF_CALENDAR_COLOR_PRESETS } from "@/lib/constants/colors";
import { broadcastSalonChange } from "@/hooks/useSalonRealtime";
import { cn } from "@/lib/utils";
import type { CalendarViewType, SalonSettings, Staff } from "@/types/database";

const CURRENCY_OPTIONS = [
  { code: "SAR", symbol: "ر.س", label: "ريال سعودي (SAR / ر.س)" },
  { code: "AED", symbol: "د.إ", label: "درهم إماراتي (AED / د.إ)" },
  { code: "KWD", symbol: "د.ك", label: "دينار كويتي (KWD / د.ك)" },
  { code: "QAR", symbol: "ر.ق", label: "ريال قطري (QAR / ر.ق)" },
  { code: "BHD", symbol: "د.ب", label: "دينار بحريني (BHD / د.ب)" },
  { code: "OMR", symbol: "ر.ع", label: "ريال عماني (OMR / ر.ع)" },
  { code: "JOD", symbol: "د.أ", label: "دينار أردني (JOD / د.أ)" },
  { code: "EGP", symbol: "ج.م", label: "جنيه مصري (EGP / ج.م)" },
  { code: "USD", symbol: "$", label: "دولار أمريكي (USD / $)" },
];

const TIMEZONE_OPTIONS = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Qatar",
  "Asia/Bahrain",
  "Asia/Muscat",
  "Asia/Amman",
  "Africa/Cairo",
  "Europe/London",
  "UTC",
];

export function SettingsView({
  initialSettings,
  initialStaff,
}: {
  initialSettings: SalonSettings;
  initialStaff: Staff[];
}) {
  const router = useRouter();

  const [loungeName, setLoungeName] = React.useState(
    initialSettings.lounge_name
  );
  const [currencyCode, setCurrencyCode] = React.useState(
    initialSettings.currency_code
  );
  const [currencySymbol, setCurrencySymbol] = React.useState(
    initialSettings.currency_symbol
  );
  const [timezone, setTimezone] = React.useState(initialSettings.timezone);
  const [workStartTime, setWorkStartTime] = React.useState(
    initialSettings.work_start_time
  );
  const [workEndTime, setWorkEndTime] = React.useState(
    initialSettings.work_end_time
  );
  const [defaultDuration, setDefaultDuration] = React.useState(
    String(initialSettings.default_duration_minutes)
  );
  const [defaultView, setDefaultView] = React.useState<CalendarViewType>(
    initialSettings.default_calendar_view
  );
  const [slotInterval, setSlotInterval] = React.useState(
    String(initialSettings.slot_interval_minutes)
  );

  const [staffList, setStaffList] = React.useState<Staff[]>(initialStaff);
  const [savingSettings, setSavingSettings] = React.useState(false);
  const [savingStaffId, setSavingStaffId] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleCurrencyPresetChange = (code: string) => {
    setCurrencyCode(code);
    const match = CURRENCY_OPTIONS.find((c) => c.code === code);
    if (match) {
      setCurrencySymbol(match.symbol);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);
    setSavingSettings(true);

    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lounge_name: loungeName,
          currency_code: currencyCode,
          currency_symbol: currencySymbol,
          timezone,
          work_start_time: workStartTime,
          work_end_time: workEndTime,
          default_duration_minutes: Number(defaultDuration),
          default_calendar_view: defaultView,
          slot_interval_minutes: Number(slotInterval),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "تعذر حفظ الإعدادات.");
        return;
      }

      broadcastSalonChange("settings");
      setSuccessMsg("تم حفظ إعدادات الصالون بنجاح.");
      router.refresh();
    } catch {
      setErrorMsg("تعذر الاتصال بالخادم.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleStaffColorChange = async (member: Staff, hex: string) => {
    setSavingStaffId(member.id);
    setStaffList((prev) =>
      prev.map((s) =>
        s.id === member.id ? { ...s, calendar_color: hex } : s
      )
    );
    try {
      const res = await fetch(`/api/staff/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calendar_color: hex }),
      });
      if (res.ok) {
        broadcastSalonChange("staff");
        router.refresh();
      }
    } finally {
      setSavingStaffId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="الإعدادات"
        subtitle="تخصيص معلومات الصالون والعملة والمنطقة الزمنية وساعات العمل وألوان الموظفات"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Settings Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">إعدادات الصالون والتقويم</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="set-lounge-name">اسم الصالون *</Label>
                <Input
                  id="set-lounge-name"
                  required
                  value={loungeName}
                  onChange={(e) => setLoungeName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="set-currency-code">العملة</Label>
                  <Select
                    id="set-currency-code"
                    value={currencyCode}
                    onChange={(e) => handleCurrencyPresetChange(e.target.value)}
                  >
                    {CURRENCY_OPTIONS.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="set-currency-symbol">رمز العملة *</Label>
                  <Input
                    id="set-currency-symbol"
                    required
                    value={currencySymbol}
                    onChange={(e) => setCurrencySymbol(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="set-timezone">المنطقة الزمنية</Label>
                  <Select
                    id="set-timezone"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                  >
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="set-work-start">بداية العمل</Label>
                  <Input
                    id="set-work-start"
                    type="time"
                    required
                    value={workStartTime}
                    onChange={(e) => setWorkStartTime(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="set-work-end">نهاية العمل</Label>
                  <Input
                    id="set-work-end"
                    type="time"
                    required
                    value={workEndTime}
                    onChange={(e) => setWorkEndTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="set-default-dur">
                    المدة الافتراضية للموعد (دقيقة)
                  </Label>
                  <Input
                    id="set-default-dur"
                    type="number"
                    min="15"
                    step="15"
                    required
                    value={defaultDuration}
                    onChange={(e) => setDefaultDuration(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="set-default-view">
                    العرض الافتراضي للتقويم
                  </Label>
                  <Select
                    id="set-default-view"
                    value={defaultView}
                    onChange={(e) =>
                      setDefaultView(e.target.value as CalendarViewType)
                    }
                  >
                    <option value="timeGridWeek">أسبوعي</option>
                    <option value="timeGridDay">يومي</option>
                    <option value="dayGridMonth">شهري</option>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="set-slot-interval">
                    الفاصل الزمني للتقويم
                  </Label>
                  <Select
                    id="set-slot-interval"
                    value={slotInterval}
                    onChange={(e) => setSlotInterval(e.target.value)}
                  >
                    <option value="15">١٥ دقيقة</option>
                    <option value="30">٣٠ دقيقة</option>
                    <option value="60">٦٠ دقيقة</option>
                  </Select>
                </div>
              </div>

              {successMsg && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
                  <CheckCircle2 className="size-4 text-emerald-700" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900"
                >
                  {errorMsg}
                </div>
              )}

              <Button type="submit" disabled={savingSettings}>
                {savingSettings ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                <span>حفظ الإعدادات</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right Column: Staff Colors + Backup & Security */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Palette className="size-4 text-gold" />
                <span>ألوان الموظفات في التقويم</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {staffList.map((member) => (
                <div
                  key={member.id}
                  className="rounded-xl border border-border bg-ivory/40 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-espresso">
                    <span>{member.full_name}</span>
                    {savingStaffId === member.id && (
                      <Loader2 className="size-3.5 animate-spin text-gold" />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {STAFF_CALENDAR_COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() =>
                          handleStaffColorChange(member, preset.hex)
                        }
                        title={preset.name}
                        className={cn(
                          "size-7 rounded-lg border-2 cursor-pointer",
                          member.calendar_color.toUpperCase() ===
                            preset.hex.toUpperCase()
                            ? "border-espresso scale-105"
                            : "border-transparent"
                        )}
                        style={{ backgroundColor: preset.hex }}
                        aria-label={`${member.full_name} - ${preset.name}`}
                      />
                    ))}
                    <input
                      type="color"
                      value={member.calendar_color}
                      onChange={(e) =>
                        handleStaffColorChange(member, e.target.value)
                      }
                      className="h-7 w-9 cursor-pointer rounded-md border border-border bg-white p-0.5"
                      aria-label={`لون مخصص لـ ${member.full_name}`}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <DatabaseBackup className="size-4 text-gold" />
                <span>النسخ الاحتياطي والأمان</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <a
                href="/api/settings/backup?type=sqlite"
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-bronze px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-bronze-hover"
              >
                <Download className="size-4" />
                <span>تنزيل نسخة قاعدة البيانات (.db)</span>
              </a>
              <a
                href="/api/settings/backup?type=json"
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-champagne bg-white px-4 py-2 text-xs font-semibold text-espresso hover:bg-ivory-soft"
              >
                <Download className="size-4 text-gold" />
                <span>تصدير كامل البيانات (JSON)</span>
              </a>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-700" />
                  <p className="leading-relaxed">
                    هذا النظام مصمم لمديرة واحدة بدون شاشة تسجيل دخول داخلية؛
                    لذا يجب تشغيله خلف شبكة خاصة أو بوابة وصول محمية (مثل
                    Cloudflare Access أو VPN) قبل إدخال بيانات العميلات الحقيقية.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
