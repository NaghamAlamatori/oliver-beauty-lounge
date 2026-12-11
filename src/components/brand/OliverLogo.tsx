import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface OliverLogoProps {
  compact?: boolean;
  className?: string;
}

export function OliverLogo({ compact = false, className }: OliverLogoProps) {
  if (compact) {
    return (
      <Link
        to="/"
        className={cn(
          "group inline-flex items-center gap-2.5 focus:outline-none",
          className
        )}
        aria-label="OLIVER BEAUTY LOUNGE — الصفحة الرئيسية"
      >
        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-champagne bg-[#EADBC8] shadow-xs">
          <img
            src="/images/oliver-logo.jpg"
            alt="شعار OLIVER BEAUTY LOUNGE"
            className="size-full object-cover object-center"
          />
        </span>
        <span className="font-brand flex flex-col leading-none" dir="ltr">
          <span className="text-base font-bold tracking-[0.14em] text-bronze">
            OLIVER
          </span>
          <span className="mt-0.5 text-[9px] font-semibold tracking-[0.18em] text-taupe-ink">
            BEAUTY LOUNGE
          </span>
        </span>
      </Link>
    );
  }

  return (
    <Link
      to="/"
      className={cn(
        "group flex w-full flex-col items-center rounded-xl py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
        className
      )}
      aria-label="OLIVER BEAUTY LOUNGE — الصفحة الرئيسية"
    >
      <div className="mb-2.5 flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-champagne/70 bg-[#EFE6D8] shadow-xs transition-colors group-hover:border-gold">
        <img
          src="/images/oliver-logo.jpg"
          alt="شعار OLIVER BEAUTY LOUNGE"
          className="size-full object-cover object-center"
        />
      </div>
      <div className="font-brand flex flex-col items-center leading-none" dir="ltr">
        <span className="text-xl font-bold tracking-[0.2em] text-gold-ink">
          OLIVER
        </span>
        <span className="mt-1.5 text-[10px] font-semibold tracking-[0.22em] text-taupe-ink">
          BEAUTY LOUNGE
        </span>
      </div>
    </Link>
  );
}
