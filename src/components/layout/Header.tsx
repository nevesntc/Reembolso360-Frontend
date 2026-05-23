import { useState } from "react";
import { Bell, ChevronDown, LogOut, Search } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useAuth, roleLabel } from "@/lib/auth";

export function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  if (!user) return null;

  const initials = user.name.split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur lg:px-8">
      <div className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="Buscar solicitações, colaboradores..."
          className="h-10 w-full rounded-lg border bg-card pl-9 pr-3 text-sm outline-none ring-primary/20 transition focus:ring-2"
        />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => toast.info("Notificações estarão disponíveis em uma próxima versão.")}
          className="rounded-lg border bg-card p-2.5 text-muted-foreground transition hover:text-foreground"
        >
          <Bell className="h-4 w-4" />
        </button>
        <div className="relative">
          <button
            onClick={() => setOpen(value => !value)}
            className="flex items-center gap-3 rounded-lg border bg-card py-1.5 pl-1.5 pr-3 transition hover:bg-accent"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
              {initials}
            </span>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-tight">{user.name}</p>
              <p className="text-[11px] text-muted-foreground">{roleLabel[user.role]} · {user.department ?? "Sem departamento"}</p>
            </div>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border bg-popover shadow-elevated">
              <div className="border-b px-4 py-3">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
              <button
                onClick={() => {
                  logout();
                  navigate({ to: "/login" });
                }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/5"
              >
                <LogOut className="h-4 w-4" /> Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
