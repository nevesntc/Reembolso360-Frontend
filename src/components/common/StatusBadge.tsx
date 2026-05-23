import { cn } from "@/lib/utils";
import { statusLabel, statusTone } from "@/lib/status";
import type { ReimbursementStatus } from "@/types";

const toneStyles: Record<string, string> = {
  success: "bg-success/10 text-success ring-success/20",
  warning: "bg-warning/15 text-warning-foreground ring-warning/30",
  destructive: "bg-destructive/10 text-destructive ring-destructive/20",
  info: "bg-info/10 text-info ring-info/20",
  muted: "bg-muted text-muted-foreground ring-border",
};

export function StatusBadge({ status, className }: { status: ReimbursementStatus; className?: string }) {
  const tone = statusTone[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        toneStyles[tone],
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", {
        "bg-success": tone === "success",
        "bg-warning": tone === "warning",
        "bg-destructive": tone === "destructive",
        "bg-info": tone === "info",
        "bg-muted-foreground": tone === "muted",
      })} />
      {statusLabel[status]}
    </span>
  );
}
