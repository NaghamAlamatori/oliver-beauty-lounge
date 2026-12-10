import Link from "next/link";
import { cn } from "@/lib/utils";

interface OliverLogoProps {
  compact?: boolean;
  className?: string;
}

export function OliverLogo({ compact = false, className }: OliverLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-3 focus:outline-none",
        className
      )}
      aria-label="OLIVER BEAUTY LOUNGE — الصفحة الرئيسية"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-champagne bg-ivory-soft text-bronze shadow-xs transition-colors group-hover:border-gold group-hover:bg-ivory-active">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-bronze"
        >
          <circle
            cx="12"
            cy="12"
            r="8.25"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <circle
            cx="12"
            cy="12"
            r="4.25"
            stroke="#A77A43"
            strokeWidth="1.25"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none" dir="ltr">
        <span
          className={cn(
            "font-bold tracking-[0.14em] text-bronze",
            compact ? "text-base" : "text-xl"
          )}
        >
          OLIVER
        </span>
        {!compact && (
          <span className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-taupe">
            BEAUTY LOUNGE
          </span>
        )}
      </span>
    </Link>
  );
}
