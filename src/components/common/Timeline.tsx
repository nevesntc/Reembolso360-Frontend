import type { TimelineEvent } from "@/types";
import { formatDateTime } from "@/lib/status";
import { CheckCircle2, MessageSquare } from "lucide-react";

export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="relative space-y-6 border-l border-border pl-6">
      {events.map((e, i) => (
        <li key={e.id} className="relative">
          <span className="absolute -left-[31px] top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-background">
            <CheckCircle2 className="h-3 w-3" />
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <p className="text-sm font-medium">{e.action}</p>
            <time className="text-xs text-muted-foreground">{formatDateTime(e.date)}</time>
          </div>
          <p className="text-xs text-muted-foreground">por {e.actor}</p>
          {e.comment && (
            <div className="mt-2 flex gap-2 rounded-lg bg-muted/60 p-3 text-sm">
              <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
              <p className="text-muted-foreground">{e.comment}</p>
            </div>
          )}
          {i === events.length - 1 && <div />}
        </li>
      ))}
    </ol>
  );
}
