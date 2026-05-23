import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ChevronRight, Filter, PlusCircle, Search } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/States";
import { reimbursementService } from "@/services/api";
import { categoryLabel, categoryOptions, formatBRL, formatDate, statusLabel } from "@/lib/status";
import { useAuth } from "@/lib/auth";
import type { ReimbursementCategory, ReimbursementStatus } from "@/types";

export const Route = createFileRoute("/_app/reembolsos/")({
  component: List,
});

const statusOptions: { value: ReimbursementStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "Todos status" },
  ...(Object.entries(statusLabel) as [ReimbursementStatus, string][]).map(([value, label]) => ({ value, label })),
];

function List() {
  const { hasRole } = useAuth();
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["reimbursements"], queryFn: reimbursementService.list });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ReimbursementStatus | "ALL">("ALL");
  const [category, setCategory] = useState<ReimbursementCategory | "ALL">("ALL");

  const filtered = useMemo(() => {
    return (data ?? []).filter(reimbursement => {
      if (status !== "ALL" && reimbursement.status !== status) return false;
      if (category !== "ALL" && reimbursement.category !== category) return false;
      if (search && !`${reimbursement.title} ${reimbursement.requester.name}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [category, data, search, status]);

  const canCreate = hasRole("EMPLOYEE", "MANAGER", "ADMIN");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reembolsos</h1>
          <p className="text-sm text-muted-foreground">Acompanhe as solicitações da sua organização em tempo real.</p>
        </div>
        {canCreate && (
          <Link
            to="/reembolsos/novo"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            <PlusCircle className="h-4 w-4" /> Nova solicitação
          </Link>
        )}
      </div>

      <div className="rounded-2xl border bg-card p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              placeholder="Buscar por título ou colaborador"
              value={search}
              onChange={event => setSearch(event.target.value)}
              className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm outline-none ring-primary/20 focus:ring-2"
            />
          </div>
          <select
            value={status}
            onChange={event => setStatus(event.target.value as ReimbursementStatus | "ALL")}
            className="h-10 rounded-lg border bg-background px-3 text-sm outline-none ring-primary/20 focus:ring-2"
          >
            {statusOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <select
            value={category}
            onChange={event => setCategory(event.target.value as ReimbursementCategory | "ALL")}
            className="h-10 rounded-lg border bg-background px-3 text-sm outline-none ring-primary/20 focus:ring-2"
          >
            <option value="ALL">Todas categorias</option>
            {categoryOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <button
            type="button"
            onClick={() => toast.info("Filtros avançados estarão disponíveis em breve.")}
            className="inline-flex h-10 items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium hover:bg-accent"
          >
            <Filter className="h-4 w-4" /> Mais filtros
          </button>
        </div>
      </div>

      {isLoading ? <LoadingState /> : isError ? (
        <ErrorState description={(error as Error).message} />
      ) : filtered.length === 0 ? (
        <EmptyState title="Nenhuma solicitação encontrada" description="Ajuste os filtros ou crie uma nova solicitação." />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Título</th>
                  <th className="px-4 py-3 font-medium">Colaborador</th>
                  <th className="px-4 py-3 font-medium">Categoria</th>
                  <th className="px-4 py-3 font-medium">Valor</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Despesa</th>
                  <th className="px-4 py-3 font-medium">Criada em</th>
                  <th className="px-4 py-3 font-medium text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map(reimbursement => (
                  <tr key={reimbursement.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium">{reimbursement.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">{reimbursement.requester.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{categoryLabel[reimbursement.category]}</td>
                    <td className="px-4 py-3 font-semibold">{formatBRL(reimbursement.amount)}</td>
                    <td className="px-4 py-3"><StatusBadge status={reimbursement.status} /></td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(reimbursement.expenseDate)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(reimbursement.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link to="/reembolsos/$id" params={{ id: reimbursement.id }} className="inline-flex items-center gap-1 text-primary hover:underline">
                        Detalhes <ChevronRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
