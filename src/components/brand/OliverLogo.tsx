import Link from "next/link";
import { cn } from "@/lib/utils";

interface OliverLogoProps {
  compact?: boolean;
  className?: string;
}

export function OliverLogo({ compact = false, className }: OliverLogoProps) {
  if (compact) {
    return (
      <Link
        href="/"
        className={cn(
          "group inline-flex items-center gap-2.5 focus:outline-none",
          className
        )}
        aria-label="OLIVER BEAUTY LOUNGE — الصفحة الرئيسية"
      >
        <span className="size-10 shrink-0 overflow-hidden rounded-xl border border-champagne bg-[#EDE0CF] shadow-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/oliver-logo.jpg"
            alt="شعار OLIVER BEAUTY LOUNGE"
            className="size-full scale-[1.45] object-cover object-[50%_24%]"
          />
        </span>
        <span className="flex flex-col leading-none" dir="ltr">
          <span className="text-base font-bold tracking-[0.14em] text-bronze">
            OLIVER
          </span>
          <span className="mt-0.5 text-[9px] font-semibold tracking-[0.18em] text-taupe">
            BEAUTY LOUNGE
          </span>
        </span>
      </Link>
    );
  }

  return (
    <Link
      href="/"
      className={cn(
        "group block w-full overflow-hidden rounded-2xl border border-champagne/80 bg-[#EDE0CF] p-2.5 shadow-xs transition-colors hover:border-gold focus:outline-none",
        className
      )}
      aria-label="OLIVER BEAUTY LOUNGE — الصفحة الرئيسية"
    >
      <div className="flex items-center gap-3">
        <div className="size-14 shrink-0 overflow-hidden rounded-xl border border-champagne/70 bg-[#EDE0CF]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/oliver-logo.jpg"
            alt="شعار OLIVER BEAUTY LOUNGE"
            className="size-full scale-[1.45] object-cover object-[50%_24%]"
          />
        </div>
        <div className="flex min-w-0 flex-col leading-none" dir="ltr">
          <span className="text-xl font-bold tracking-[0.14em] text-bronze">
            OLIVER
          </span>
          <span className="mt-1.5 text-[10px] font-semibold tracking-[0.18em] text-taupe">
            BEAUTY LOUNGE
          </span>
        </div>
      </div>
    </Link>
  );
}
