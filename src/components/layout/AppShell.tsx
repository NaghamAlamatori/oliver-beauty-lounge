import * as React from "react";
import { Link, useLocation } from "react-router-dom";
import { CalendarOff, Menu, Plus, X } from "lucide-react";
import { MAIN_NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { OliverLogo } from "@/components/brand/OliverLogo";
import { ShellProvider, useShellContext } from "@/components/layout/ShellContext";

function isRouteActive(
  pathname: string,
  href: string,
  matchPrefix?: string
): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  if (matchPrefix) {
    return pathname === href || pathname.startsWith(`${matchPrefix}/`);
  }
  return pathname === href;
}

function SidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const { pathname } = useLocation();
  const { staffLegend } = useShellContext();

  return (
    <div className="flex h-full flex-col justify-between gap-6 p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2">
          <OliverLogo />
        </div>

        <Link
          to="/appointments/new"
          onClick={onNavigate}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-bronze px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-bronze-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>موعد جديد</span>
        </Link>

        <div className="space-y-1.5">
          <p className="px-2 text-[11px] font-semibold text-taupe-ink">
            القائمة الرئيسية
          </p>
          <nav aria-label="التنقل الرئيسي" className="space-y-1">
            {MAIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(
                pathname,
                item.href,
                item.matchPrefix
              );
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
                    active
                      ? "bg-ivory-active text-bronze shadow-[inset_0_0_0_1px_rgba(167,122,67,0.22)]"
                      : "text-espresso hover:bg-ivory-soft"
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-[18px] shrink-0",
                      active ? "text-bronze" : "text-taupe-ink"
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              to="/off-days/new"
              onClick={onNavigate}
              aria-current={pathname.startsWith("/off-days") ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
                pathname.startsWith("/off-days")
                  ? "bg-ivory-active text-bronze shadow-[inset_0_0_0_1px_rgba(167,122,67,0.22)]"
                  : "text-espresso hover:bg-ivory-soft"
              )}
            >
              <CalendarOff
                aria-hidden="true"
                className={cn(
                  "size-[18px] shrink-0",
                  pathname.startsWith("/off-days")
                    ? "text-bronze"
                    : "text-taupe-ink"
                )}
              />
              <span>إضافة يوم عطلة</span>
            </Link>
          </nav>
        </div>
      </div>

      {staffLegend.length > 0 && (
        <div className="rounded-2xl border border-border/80 bg-ivory/70 p-3.5">
          <p className="mb-2.5 text-xs font-bold text-espresso">
            الموظفون النشطون
          </p>
          <ul className="space-y-2">
            {staffLegend
              .filter((s) => s.is_active)
              .map((member) => (
                <li
                  key={member.id}
                  className="flex items-center gap-2.5 text-xs font-medium text-espresso"
                >
                  <span
                    className="size-3.5 shrink-0 rounded-full border border-black/10"
                    style={{ backgroundColor: member.calendar_color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{member.full_name}</span>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function AppShellInner({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const [drawerPath, setDrawerPath] = React.useState<string | null>(null);
  const drawerOpen = drawerPath === pathname;
  const openDrawer = () => setDrawerPath(pathname);
  const closeDrawer = React.useCallback(() => setDrawerPath(null), []);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!drawerOpen) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, closeDrawer]);

  const mobileQuickItems = MAIN_NAV_ITEMS.slice(0, 3); // التقويم، العملاء، الموظفون

  return (
    <div className="min-h-dvh bg-ivory text-espresso">
      {/* Tablet & Mobile Top Header (< 1024px) */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openDrawer}
            className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-ivory-soft text-espresso transition-colors duration-150 hover:bg-ivory-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
            aria-label="فتح القائمة"
            aria-expanded={drawerOpen}
            aria-controls="oliver-mobile-drawer"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <OliverLogo compact />
        </div>

        <Link
          to="/appointments/new"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-bronze px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-bronze-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>موعد جديد</span>
        </Link>
      </header>

      {/* Slide-over Navigation Drawer for Tablet & Mobile (opens from inline-start = RIGHT in RTL) */}
      {drawerOpen && (
        <div
          id="oliver-mobile-drawer"
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="قائمة التنقل"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="إغلاق القائمة"
            className="fixed inset-0 bg-espresso/45 cursor-pointer"
            onClick={closeDrawer}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-e border-border bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
              <span className="text-xs font-bold text-taupe-ink">
                القائمة الرئيسية
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDrawer}
                className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-taupe-ink transition-colors duration-150 hover:bg-ivory-soft hover:text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                aria-label="إغلاق القائمة"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarContent onNavigate={closeDrawer} />
            </div>
          </aside>
        </div>
      )}

      {/* Desktop + Main Layout */}
      <div className="mx-auto flex min-h-dvh max-w-[1600px] items-stretch">
        {/* Desktop Right Sidebar (>= 1024px) */}
        <aside className="hidden w-[256px] shrink-0 border-e border-border bg-white lg:block">
          <div className="sticky top-0 h-dvh overflow-y-auto">
            <SidebarContent />
          </div>
        </aside>

        {/* Main Workspace Content (Left side in RTL) */}
        <main className="min-w-0 flex-1 px-4 py-5 pb-24 md:px-6 md:py-6 md:pb-8 lg:px-8 lg:py-7">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (< 768px) */}
      <nav
        aria-label="التنقل السريع للجوال"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white md:hidden"
      >
        <div className="grid grid-cols-5 items-center gap-1 px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
          {mobileQuickItems.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(pathname, item.href, item.matchPrefix);
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
                  active ? "bg-ivory-active text-bronze" : "text-taupe-ink"
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                <span className="truncate">{item.shortLabel}</span>
              </Link>
            );
          })}

          <Link
            to="/appointments/new"
            aria-current={pathname === "/appointments/new" ? "page" : undefined}
            className={cn(
              "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
              pathname === "/appointments/new"
                ? "bg-bronze text-white"
                : "bg-ivory-soft text-bronze"
            )}
          >
            <Plus className="size-5" aria-hidden="true" />
            <span className="truncate">موعد</span>
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-expanded={drawerOpen}
            aria-controls="oliver-mobile-drawer"
            className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold text-taupe-ink transition-colors duration-150 hover:bg-ivory-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
          >
            <Menu className="size-5" aria-hidden="true" />
            <span className="truncate">المزيد</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ShellProvider>
      <AppShellInner>{children}</AppShellInner>
    </ShellProvider>
  );
}
