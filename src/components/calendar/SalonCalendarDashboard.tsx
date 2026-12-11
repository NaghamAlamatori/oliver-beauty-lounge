import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import FullCalendar, {
  type CalendarRef,
  type DateClickInfo,
  type DatesSetInfo,
  type EventClickInfo,
  type EventDisplayInfo,
  type EventInput,
} from "@fullcalendar/react";
import classicTheme from "@fullcalendar/react/themes/classic";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import listPlugin from "@fullcalendar/react/list";
import arSaLocale from "@fullcalendar/react/locales/ar-sa";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";
import {
  CalendarDays,
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useShellContext } from "@/components/layout/ShellContext";
import { useSalonRealtime } from "@/hooks/useSalonRealtime";
import { CurrencyText } from "@/components/ui/CurrencyText";
import { getPastelCardStyles } from "@/lib/constants/colors";
import { cn } from "@/lib/utils";
import type {
  AppointmentStatus,
  AppointmentWithRelations,
  CalendarViewType,
  SalonSettings,
  Staff,
  StaffOffDay,
} from "@/types/database";

interface DashboardStats {
  todayAppointmentsCount: number;
  newClientsThisWeek: number;
  expectedTodayRevenue: number;
  staffOffTodayCount: number;
}

interface SalonCalendarDashboardProps {
  initialAppointments: AppointmentWithRelations[];
  initialOffDays: StaffOffDay[];
  initialStaff: Staff[];
  initialSettings: SalonSettings;
  initialStats: DashboardStats;
  initialToday: string;
}

type ExtendedCalendarView = CalendarViewType | "listWeek";

function addDaysToIsoDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function formatArabicShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("ar-SA", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(dt);
}

const STATUS_BADGE_MAP: Record<
  AppointmentStatus,
  { label: string; className: string }
> = {
  scheduled: {
    label: "مجدول",
    className: "bg-ivory-active text-bronze",
  },
  completed: {
    label: "مكتمل",
    className: "bg-emerald-100 text-emerald-900",
  },
  cancelled: {
    label: "ملغي",
    className: "bg-red-100 text-red-900 line-through",
  },
  no_show: {
    label: "عدم حضور",
    className: "bg-amber-100 text-amber-900",
  },
};

export function SalonCalendarDashboard({
  initialAppointments,
  initialOffDays,
  initialStaff,
  initialSettings,
  initialStats,
  initialToday,
}: SalonCalendarDashboardProps) {
  const navigate = useNavigate();
  const calendarRef = React.useRef<CalendarRef | null>(null);
  const { setStaffLegend } = useShellContext();

  const [appointments, setAppointments] =
    React.useState<AppointmentWithRelations[]>(initialAppointments);
  const [offDays, setOffDays] = React.useState<StaffOffDay[]>(initialOffDays);
  const [staff, setStaff] = React.useState<Staff[]>(initialStaff);
  const [settings, setSettings] = React.useState<SalonSettings>(initialSettings);
  const [stats, setStats] = React.useState<DashboardStats>(initialStats);
  const [today, setToday] = React.useState<string>(initialToday);

  const [selectedStaffId, setSelectedStaffId] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = React.useState<string>("");

  const [isMobile, setIsMobile] = React.useState<boolean>(false);
  const [activeView, setActiveView] = React.useState<ExtendedCalendarView>(
    initialSettings.default_calendar_view
  );
  const [selectedDate, setSelectedDate] = React.useState<string>(initialToday);
  const [calendarTitle, setCalendarTitle] = React.useState<string>("");
  const [loading, setLoading] = React.useState<boolean>(false);

  // Sync active staff legend to AppShell sidebar
  React.useEffect(() => {
    setStaffLegend(
      staff.map((s) => ({
        id: s.id,
        full_name: s.full_name,
        calendar_color: s.calendar_color,
        is_active: s.is_active,
      }))
    );
  }, [staff, setStaffLegend]);

  // Detect mobile viewport (< 768px) and switch initial view appropriately
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = (matches: boolean) => {
      setIsMobile(matches);
      if (matches) {
        setActiveView((prev) =>
          prev === "timeGridWeek" ? "timeGridDay" : prev
        );
      }
    };
    apply(mq.matches);
    const handler = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Debounce search input
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchCalendarData = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/calendar", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setAppointments(data.appointments ?? []);
      setOffDays(data.offDays ?? []);
      setStaff(data.staff ?? []);
      if (data.settings) setSettings(data.settings);
      if (data.stats) setStats(data.stats);
      if (data.today) setToday(data.today);
    } finally {
      setLoading(false);
    }
  }, []);

  useSalonRealtime(() => {
    void fetchCalendarData();
  });

  const filteredAppointments = React.useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    return appointments.filter((appt) => {
      if (selectedStaffId !== "all" && appt.staff_id !== selectedStaffId) {
        return false;
      }
      if (!q) return true;
      const clientName = appt.client?.full_name?.toLowerCase() ?? "";
      const clientMobile = appt.client?.mobile_number?.toLowerCase() ?? "";
      const staffName = appt.staff?.full_name?.toLowerCase() ?? "";
      const serviceNames = appt.services
        .map((s) => s.service_name_snapshot.toLowerCase())
        .join(" ");
      return (
        clientName.includes(q) ||
        clientMobile.includes(q) ||
        staffName.includes(q) ||
        serviceNames.includes(q)
      );
    });
  }, [appointments, selectedStaffId, debouncedSearch]);

  const filteredOffDays = React.useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    return offDays.filter((off) => {
      if (selectedStaffId !== "all" && off.staff_id !== selectedStaffId) {
        return false;
      }
      if (!q) return true;
      const staffName = off.staff?.full_name?.toLowerCase() ?? "";
      return staffName.includes(q) || (off.notes?.toLowerCase().includes(q) ?? false);
    });
  }, [offDays, selectedStaffId, debouncedSearch]);

  // Sync FullCalendar view when activeView changes
  React.useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (!api) return;
    if (api.view.type !== activeView) {
      api.changeView(activeView);
    }
  }, [activeView]);

  const events: EventInput[] = React.useMemo(() => {
    const apptEvents: EventInput[] = filteredAppointments.map((appt) => {
      const palette = getPastelCardStyles(appt.staff?.calendar_color);
      const isCancelled = appt.status === "cancelled";
      const cardBg = isCancelled ? "#F3EFEA" : palette.cardBg;
      const cardBorder = isCancelled ? "#D8CFC3" : palette.cardBorder;
      return {
        id: `appt:${appt.id}`,
        title: appt.client?.full_name ?? "عميل",
        start: `${appt.appointment_date}T${appt.start_time}:00`,
        end: `${appt.appointment_date}T${appt.end_time}:00`,
        color: cardBg,
        backgroundColor: cardBg,
        borderColor: cardBorder,
        textColor: "#3A2A1D",
        classNames: ["oliver-fc-event"],
        extendedProps: {
          kind: "appointment",
          appointment: appt,
          cardBg,
          cardBorder,
        },
      };
    });

    const offDayEvents: EventInput[] = filteredOffDays.map((off) => ({
      id: `offday:${off.id}`,
      title: `إجازة • ${off.staff?.full_name ?? "موظف"}`,
      start: off.start_date,
      end: addDaysToIsoDate(off.end_date, 1),
      allDay: true,
      color: "#E8DDCE",
      backgroundColor: "#E8DDCE",
      borderColor: "#D2C4B0",
      textColor: "#3A2A1D",
      classNames: ["oliver-fc-event"],
      extendedProps: {
        kind: "offday",
        offDay: off,
        cardBg: "#E8DDCE",
        cardBorder: "#D2C4B0",
      },
    }));

    return [...offDayEvents, ...apptEvents];
  }, [filteredAppointments, filteredOffDays]);

  const handleDateClick = (info: DateClickInfo) => {
    const dateStr = info.dateStr.slice(0, 10);
    const hasTime = info.dateStr.includes("T") && !info.allDay;
    const timeStr = hasTime
      ? info.dateStr.slice(11, 16)
      : settings.work_start_time.slice(0, 5);
    navigate(`/appointments/new?date=${dateStr}&time=${timeStr}`);
  };

  const handleEventClick = (info: EventClickInfo) => {
    const props = info.event.extendedProps as {
      kind?: string;
      appointment?: AppointmentWithRelations;
      offDay?: StaffOffDay;
    };
    if (props.kind === "appointment" && props.appointment) {
      navigate(`/appointments/${props.appointment.id}`);
    } else if (props.kind === "offday" && props.offDay) {
      navigate(`/off-days/${props.offDay.id}/edit`);
    }
  };

  const handleDatesSet = (arg: DatesSetInfo) => {
    setCalendarTitle(arg.view.title);
  };

  const handleNav = (action: "prev" | "next" | "today") => {
    const api = calendarRef.current?.getApi();
    if (action === "prev") {
      api?.prev();
      setSelectedDate((d) =>
        addDaysToIsoDate(d, activeView === "timeGridDay" ? -1 : -7)
      );
    } else if (action === "next") {
      api?.next();
      setSelectedDate((d) =>
        addDaysToIsoDate(d, activeView === "timeGridDay" ? 1 : 7)
      );
    } else {
      api?.today();
      setSelectedDate(today);
    }
  };

  const handleJumpToDate = (dateValue: string) => {
    if (!dateValue) return;
    setSelectedDate(dateValue);
    calendarRef.current?.getApi().gotoDate(dateValue);
  };

  const renderEventContent = (arg: EventDisplayInfo) => {
    const props = arg.event.extendedProps as {
      kind?: string;
      appointment?: AppointmentWithRelations;
      offDay?: StaffOffDay;
    };

    if (props.kind === "offday" && props.offDay) {
      return (
        <div className="flex h-full w-full flex-col gap-0.5 px-2.5 py-1.5 text-start leading-snug text-espresso">
          <span className="truncate text-[11px] font-bold text-espresso">
            إجازة • {props.offDay.staff?.full_name ?? "موظف"}
          </span>
          <span className="truncate font-brand text-[10px] font-medium tabular-nums text-taupe-ink">
            يوم عطلة ({props.offDay.start_date}
            {props.offDay.end_date !== props.offDay.start_date
              ? ` ← ${props.offDay.end_date}`
              : ""}
            )
          </span>
        </div>
      );
    }

    if (props.kind === "appointment" && props.appointment) {
      const appt = props.appointment;
      const firstService = appt.services[0]?.service_name_snapshot ?? "خدمة";
      const extraCount = Math.max(0, appt.services.length - 1);
      const palette = getPastelCardStyles(appt.staff?.calendar_color);
      const isCancelled = appt.status === "cancelled";
      const statusBadge = STATUS_BADGE_MAP[appt.status];

      return (
        <div className="flex h-full w-full flex-col justify-start gap-0.5 overflow-hidden px-2 py-1.5 text-start leading-snug text-espresso">
          <div className="flex items-center justify-between gap-1">
            <span
              className="font-brand block min-w-0 truncate text-[10px] font-semibold tabular-nums"
              style={{ color: isCancelled ? "#6B5B4A" : palette.accentInk }}
            >
              <bdi dir="ltr">
                {appt.start_time} - {appt.end_time}
              </bdi>
            </span>
            {appt.status !== "scheduled" && (
              <span
                className={cn(
                  "shrink-0 rounded px-1 py-0.5 text-[9px] font-bold",
                  statusBadge.className
                )}
              >
                {statusBadge.label}
              </span>
            )}
          </div>
          <p className="truncate text-xs font-bold text-espresso">
            {appt.client?.full_name}
          </p>
          <p className="truncate pb-0.5 text-[10px] font-medium text-taupe-ink">
            {firstService}
            {extraCount > 0 ? ` + ${extraCount}` : ""} • {appt.staff?.full_name}
          </p>
        </div>
      );
    }

    return null;
  };

  // Mobile card timeline items for selectedDate (day view) or 7-day range (week agenda)
  const mobileDayDates = React.useMemo(() => {
    if (activeView === "timeGridDay") {
      return [selectedDate];
    }
    return Array.from({ length: 7 }, (_, i) =>
      addDaysToIsoDate(selectedDate, i)
    );
  }, [activeView, selectedDate]);

  const todayFormattedHeader = React.useMemo(() => {
    const [y, m, d] = today.split("-").map(Number);
    return new Intl.DateTimeFormat("ar-SA", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(y, m - 1, d));
  }, [today]);

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-bold text-espresso sm:text-2xl">
            <span>لوحة المواعيد</span>
          </h1>
          <p className="mt-0.5 text-xs text-taupe-ink tabular-nums sm:text-sm">
            اليوم • {todayFormattedHeader}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72 lg:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2 text-taupe-ink"
              aria-hidden="true"
            />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث عن عميل أو موعد..."
              className="bg-white ps-10 pe-9"
              aria-label="بحث في المواعيد"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute top-1/2 end-2.5 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-taupe-ink hover:bg-ivory-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                aria-label="مسح البحث"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/off-days/new"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-champagne bg-white px-3.5 py-2 text-xs font-semibold text-espresso transition-colors duration-150 hover:bg-ivory-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:flex-none sm:text-sm"
            >
              <CalendarOff className="size-4 text-taupe-ink" aria-hidden="true" />
              <span>يوم عطلة</span>
            </Link>
            <Link
              to="/appointments/new"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-bronze px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-bronze-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:flex-none sm:text-sm"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>موعد جديد</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <p className="text-2xl font-bold tabular-nums text-espresso">
                {stats.todayAppointmentsCount}
              </p>
              <p className="text-xs font-semibold text-taupe-ink">مواعيد اليوم</p>
              <p className="text-[11px] font-medium text-gold-ink">
                الجدول اليومي
              </p>
            </div>
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#F9EAE4] text-[#9E5B52]">
              <CalendarDays className="size-5" aria-hidden="true" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <p className="text-2xl font-bold tabular-nums text-espresso">
                {stats.newClientsThisWeek}
              </p>
              <p className="text-xs font-semibold text-taupe-ink">عملاء جدد</p>
              <Link
                to="/clients"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-gold-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span>هذا الأسبوع</span>
              </Link>
            </div>
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#F3EAE0] text-bronze">
              <Users className="size-5" aria-hidden="true" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <p className="text-xl font-bold tabular-nums text-espresso sm:text-2xl">
                <CurrencyText
                  amount={stats.expectedTodayRevenue}
                  symbol={settings.currency_symbol}
                  symbolClassName="text-taupe-ink"
                />
              </p>
              <p className="text-xs font-semibold text-taupe-ink">
                الإيرادات المتوقعة
              </p>
              <p className="text-[11px] font-medium text-gold-ink">
                مواعيد اليوم بعد الخصم
              </p>
            </div>
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#F6EEDB] text-gold-ink">
              <Coins className="size-5" aria-hidden="true" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <p className="text-2xl font-bold tabular-nums text-espresso">
                {stats.staffOffTodayCount}
              </p>
              <p className="text-xs font-semibold text-taupe-ink">
                الموظفون بإجازة
              </p>
              <Link
                to="/staff"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-gold-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span>اليوم</span>
              </Link>
            </div>
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#F4E7EA] text-[#8E5763]">
              <CalendarOff className="size-5" aria-hidden="true" />
            </div>
          </div>
        </Card>
      </div>

      {/* Main Calendar Container */}
      <Card className="overflow-hidden">
        <div className="space-y-3 border-b border-border bg-white p-4">
          {/* Controls Row */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* View Switcher */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "timeGridWeek", label: "أسبوع" },
                  { id: "timeGridDay", label: "يوم" },
                  { id: "dayGridMonth", label: "شهر" },
                  { id: "listWeek", label: "أجندة" },
                ] as const
              ).map((view) => (
                <button
                  key={view.id}
                  type="button"
                  aria-pressed={activeView === view.id}
                  onClick={() => setActiveView(view.id)}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
                    activeView === view.id
                      ? "bg-ivory-active text-bronze shadow-[inset_0_0_0_1px_rgba(167,122,67,0.28)]"
                      : "bg-ivory-soft text-taupe-ink hover:bg-ivory-active/60 hover:text-espresso"
                  )}
                >
                  {view.label}
                </button>
              ))}
            </div>

            {/* Date Navigation */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav("today")}
                className="min-h-11 cursor-pointer rounded-xl border border-border bg-ivory-soft px-3.5 py-2 text-xs font-semibold text-espresso transition-colors duration-150 hover:bg-ivory-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
              >
                اليوم
              </button>

              <div className="flex items-center gap-1 rounded-xl border border-border bg-ivory-soft p-0.5">
                <button
                  type="button"
                  onClick={() => handleNav("prev")}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-espresso transition-colors duration-150 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  aria-label="الفترة السابقة"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
                <span className="px-2 text-xs font-bold tabular-nums text-espresso">
                  {isMobile && activeView !== "dayGridMonth"
                    ? formatArabicShortDate(selectedDate)
                    : calendarTitle || formatArabicShortDate(selectedDate)}
                </span>
                <button
                  type="button"
                  onClick={() => handleNav("next")}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-espresso transition-colors duration-150 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  aria-label="الفترة التالية"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
              </div>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => handleJumpToDate(e.target.value)}
                aria-label="الانتقال إلى تاريخ محدد"
                className="min-h-11 rounded-xl border border-border bg-ivory-soft px-3 py-1.5 text-xs font-semibold tabular-nums text-espresso focus-visible:border-gold focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/30"
              />
            </div>
          </div>

          {/* Staff Legend & Filters */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              aria-pressed={selectedStaffId === "all"}
              onClick={() => setSelectedStaffId("all")}
              className={cn(
                "min-h-11 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
                selectedStaffId === "all"
                  ? "bg-bronze text-white"
                  : "bg-ivory-soft text-espresso hover:bg-ivory-active"
              )}
            >
              جميع الموظفين
            </button>

            {staff
              .filter((s) => s.is_active)
              .map((member) => {
                const isSelected = selectedStaffId === member.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedStaffId(isSelected ? "all" : member.id)
                    }
                    className={cn(
                      "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
                      isSelected
                        ? "border-bronze bg-ivory-active text-bronze"
                        : "border-border bg-white text-espresso hover:bg-ivory-soft"
                    )}
                  >
                    <span
                      className="size-3 shrink-0 rounded-full"
                      style={{ backgroundColor: member.calendar_color }}
                      aria-hidden="true"
                    />
                    <span>{member.full_name}</span>
                  </button>
                );
              })}

            <Badge variant="neutral" className="ms-auto">
              <span className="size-2.5 rounded-full bg-taupe" />
              <span>يوم عطلة</span>
            </Badge>
          </div>
        </div>

        {/* Calendar Body */}
        <div className="p-3 sm:p-4">
          {loading && (
            <div className="mb-2 text-xs font-medium text-taupe-ink">
              جاري تحديث التقويم...
            </div>
          )}

          {/* Mobile Card Experience (< 768px) for Day / Week / Agenda */}
          {isMobile && activeView !== "dayGridMonth" ? (
            <div className="space-y-4">
              {mobileDayDates.map((dateStr) => {
                const dayAppointments = filteredAppointments.filter(
                  (a) => a.appointment_date === dateStr
                );
                const dayOffDays = filteredOffDays.filter(
                  (o) => dateStr >= o.start_date && dateStr <= o.end_date
                );

                return (
                  <div
                    key={dateStr}
                    className="rounded-2xl border border-border bg-ivory/40 p-3.5"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-espresso">
                          {formatArabicShortDate(dateStr)}
                        </h3>
                        <p className="text-[11px] text-taupe-ink bidi-ltr">
                          {dateStr}
                        </p>
                      </div>
                      <Link
                        to={`/appointments/new?date=${dateStr}&time=${settings.work_start_time.slice(0, 5)}`}
                        className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-bronze px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        <Plus className="size-3.5" />
                        <span>إضافة</span>
                      </Link>
                    </div>

                    {dayOffDays.length > 0 && (
                      <div className="mb-2.5 space-y-2">
                        {dayOffDays.map((off) => (
                          <Link
                            key={off.id}
                            to={`/off-days/${off.id}/edit`}
                            className="flex items-center justify-between rounded-xl border border-taupe/40 bg-offday-surface px-3 py-2.5 text-xs"
                          >
                            <div>
                              <p className="font-bold text-espresso">
                                إجازة • {off.staff?.full_name}
                              </p>
                              <p className="text-[11px] text-taupe-ink">
                                يوم عطلة ({off.start_date} ← {off.end_date})
                              </p>
                            </div>
                            <Badge variant="neutral">يوم عطلة</Badge>
                          </Link>
                        ))}
                      </div>
                    )}

                    {dayAppointments.length === 0 ? (
                      <p className="rounded-xl border border-border/70 bg-white px-3 py-4 text-center text-xs text-taupe-ink">
                        لا توجد مواعيد في هذا اليوم
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {dayAppointments.map((appt) => {
                          const palette = getPastelCardStyles(
                            appt.staff?.calendar_color
                          );
                          const isCancelled = appt.status === "cancelled";
                          const firstService =
                            appt.services[0]?.service_name_snapshot ?? "خدمة";
                          const extra = Math.max(0, appt.services.length - 1);
                          const statusBadge = STATUS_BADGE_MAP[appt.status];

                          return (
                            <Link
                              key={appt.id}
                              to={`/appointments/${appt.id}`}
                              className="block rounded-xl border p-3.5 transition-colors duration-150"
                              style={{
                                backgroundColor: isCancelled
                                  ? "#F3EFEA"
                                  : palette.cardBg,
                                borderColor: isCancelled
                                  ? "#D8CFC3"
                                  : palette.cardBorder,
                              }}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-xs font-bold">
                                    <span
                                      className="inline-flex items-center gap-1 tabular-nums bidi-ltr"
                                      style={{
                                        color: isCancelled
                                          ? "#6B5B4A"
                                          : palette.accentInk,
                                      }}
                                    >
                                      <Clock className="size-3.5" />
                                      {appt.start_time} - {appt.end_time}
                                    </span>
                                    <span className="text-taupe-ink">•</span>
                                    <span className="text-espresso">
                                      {appt.staff?.full_name}
                                    </span>
                                  </div>
                                  <p className="text-sm font-bold text-espresso">
                                    {appt.client?.full_name}
                                  </p>
                                  <p className="text-xs text-taupe-ink">
                                    {firstService}
                                    {extra > 0 ? ` + ${extra} خدمات` : ""}
                                  </p>
                                </div>
                                <span
                                  className={cn(
                                    "rounded-lg px-2 py-1 text-[10px] font-bold",
                                    statusBadge.className
                                  )}
                                >
                                  {statusBadge.label}
                                </span>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            /* FullCalendar Standard (Desktop, Tablet, and Mobile Month View) */
            <div className="oliver-fc">
              <FullCalendar
                ref={calendarRef}
                plugins={[
                  classicTheme,
                  dayGridPlugin,
                  timeGridPlugin,
                  interactionPlugin,
                  listPlugin,
                ]}
                initialView={activeView}
                locale={arSaLocale}
                direction="rtl"
                headerToolbar={false}
                events={events}
                eventContent={renderEventContent}
                eventDidMount={(info) => {
                  const bg = info.event.extendedProps?.cardBg as
                    | string
                    | undefined;
                  const border = info.event.extendedProps?.cardBorder as
                    | string
                    | undefined;
                  if (bg) {
                    info.el.style.setProperty("--fc-event-color", bg);
                    info.el.style.backgroundColor = bg;
                  }
                  if (border) {
                    info.el.style.borderColor = border;
                  }
                  info.el.style.borderRadius = "10px";
                }}
                slotEventOverlap={false}
                dateClick={handleDateClick}
                eventClick={handleEventClick}
                datesSet={handleDatesSet}
                slotMinTime={`${settings.work_start_time}:00`}
                slotMaxTime={`${settings.work_end_time}:00`}
                slotDuration={`00:${String(settings.slot_interval_minutes).padStart(2, "0")}:00`}
                slotHeaderFormat={{
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }}
                allDayText="يوم عطلة"
                noEventsText="لا توجد مواعيد في هذه الفترة"
                height="auto"
                expandRows
                nowIndicator
                dayMaxEvents={3}
                selectable={false}
              />
            </div>
          )}

          {/* Quick hint below calendar */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-taupe-ink">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5 text-gold" />
              <span>
                يمكن النقر على أي خانة زمنية فارغة لإضافة موعد جديد أو يوم عطلة بنفس
                التاريخ والوقت تلقائياً.
              </span>
            </span>
            <span className="bidi-ltr text-[11px]">{settings.timezone}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
