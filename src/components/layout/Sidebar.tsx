import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Receipt, CreditCard, Users, PlusCircle, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/types";

const nav: { to: string; label: string; icon: typeof LayoutDashboard; roles: Role[] }[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["EMPLOYEE", "HR", "MANAGER", "FINANCE", "ADMIN"] },
  { to: "/reembolsos", label: "Reembolsos", icon: Receipt, roles: ["EMPLOYEE", "HR", "MANAGER", "FINANCE", "ADMIN"] },
  { to: "/reembolsos/novo", label: "Nova solicitação", icon: PlusCircle, roles: ["EMPLOYEE", "MANAGER", "ADMIN"] },
  { to: "/pagamentos", label: "Pagamentos", icon: CreditCard, roles: ["FINANCE", "ADMIN"] },
  { to: "/usuarios", label: "Usuários", icon: Users, roles: ["ADMIN", "HR"] },
];

export function Sidebar() {
  const pathname = useRouterState({ select: state => state.location.pathname });
  const { user } = useAuth();
  if (!user) return null;

  return (
    <aside className="sticky top-0 hidden h-screen w-64 flex-col bg-sidebar text-sidebar-foreground lg:flex">
      <div className="flex items-center gap-2 border-b border-sidebar-border px-6 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Wallet className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <p className="text-base font-semibold tracking-tight text-white">
            Reembolso<span className="text-primary">360</span>
          </p>
          <p className="text-[11px] text-sidebar-foreground/60">Gestão corporativa</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {nav
          .filter(item => item.roles.includes(user.role))
          .map(item => {
            const active = pathname === item.to || (item.to !== "/dashboard" && pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-sidebar-accent text-white shadow-sm"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-white",
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
      </nav>
      <div className="border-t border-sidebar-border p-4 text-xs text-sidebar-foreground/60">
        © {new Date().getFullYear()} Reembolso360
      </div>
    </aside>
  );
}
