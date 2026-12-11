import { AlertCircle, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";

export function PageLoader({ message = "جاري التحميل..." }: { message?: string }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-center gap-3 p-12 text-sm font-semibold text-taupe-ink">
        <Loader2 className="size-5 motion-safe:animate-spin text-gold" aria-hidden="true" />
        <span>{message}</span>
      </CardContent>
    </Card>
  );
}

export function PageError({
  message,
  backTo = "/",
  backLabel = "العودة إلى التقويم",
}: {
  message: string;
  backTo?: string;
  backLabel?: string;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center gap-3 p-12 text-center">
        <AlertCircle className="size-8 text-red-700" />
        <p className="text-sm font-bold text-espresso">{message}</p>
        <Link
          to={backTo}
          className="inline-flex min-h-10 items-center rounded-xl bg-bronze px-4 py-2 text-xs font-semibold text-white hover:bg-bronze-hover"
        >
          {backLabel}
        </Link>
      </CardContent>
    </Card>
  );
}
