import Link from "next/link";
import { cn } from "@/lib/utils";
import { UtensilsCrossed } from "lucide-react";

export function Logo({
  className,
  href = "/",
  showText = true,
}: {
  className?: string;
  href?: string | null;
  showText?: boolean;
}) {
  const content = (
    <span className={cn("flex items-center gap-2 font-semibold", className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <UtensilsCrossed className="h-5 w-5" />
      </span>
      {showText && (
        <span className="text-lg tracking-tight">
          BUP <span className="text-primary">Cafeteria</span>
        </span>
      )}
    </span>
  );
  if (!href) return content;
  return <Link href={href}>{content}</Link>;
}
