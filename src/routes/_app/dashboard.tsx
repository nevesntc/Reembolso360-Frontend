import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, CheckCircle2, Clock, DollarSign, TrendingUp, XCircle } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { MetricCard } from "@/components/common/MetricCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/States";
import { dashboardService, reimbursementService } from "@/services/api";
import { categoryLabel, formatBRL, formatDate, statusLabel } from "@/lib/status";
import { useAuth } from "@/lib/auth";
import type { ReimbursementStatus } from "@/types";

export const Route = createFileRoute("/_app/dashboard")({
  component: Dashboard,
});

const COLORS = ["#2563eb", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#f43f5e", "#64748b"];

function Dashboard() {
  const { user } = useAuth();
  const isEmployee = user?.role === "EMPLOYEE";
  const summary = useQuery({ queryKey: ["summary"], queryFn: dashboardService.summary, enabled: !isEmployee });
  const reimbursements = useQuery({ queryKey: ["reimbursements"], queryFn: reimbursementService.list });

  if (summary.isLoading || reimbursements.isLoading) return <LoadingState label="Carregando indicadores..." />;
  if (!isEmployee && summary.isError) return <ErrorState description={(summary.error as Error).message} />;

  const ownSummary = (() => {
    const items = reimbursements.data ?? [];
    const relevant = items.filter(item => item.status !== "CANCELLED");
    const approvedStatuses = ["APPROVED_BY_HR", "APPROVED_BY_MANAGER", "PAYMENT_PENDING", "PAID"];
    const pendingStatuses = ["UNDER_HR_REVIEW", "APPROVED_BY_HR", "APPROVED_BY_MANAGER", "PAYMENT_PENDING"];
    return {
      totalRequested: relevant.reduce((sum, item) => sum + item.amount, 0),
      totalApproved: items.filter(item => approvedStatuses.includes(item.status)).reduce((sum, item) => sum + item.amount, 0),
      totalPaid: items.filter(item => item.status === "PAID").reduce((sum, item) => sum + item.amount, 0),
      pendingQuantity: items.filter(item => pendingStatuses.includes(item.status)).length,
      rejectedQuantity: items.filter(item => item.status === "REJECTED").length,
      expensesByCategory: Object.entries(
        relevant.reduce<Record<string, number>>((acc, item) => {
          acc[item.category] = (acc[item.category] ?? 0) + item.amount;
          return acc;
        }, {}),
      ).map(([category, total]) => ({ category: category as keyof typeof categoryLabel, total })),
      expensesByMonth: Object.entries(
        relevant.reduce<Record<string, number>>((acc, item) => {
          const month = item.expenseDate.slice(0, 7);
          acc[month] = (acc[month] ?? 0) + item.amount;
          return acc;
        }, {}),
      ).map(([month, total]) => ({ month, total })),
    };
  })();

  const metrics = isEmployee ? ownSummary : summary.data;

  const catData = (metrics?.expensesByCategory ?? []).map(item => ({
    name: categoryLabel[item.category],
    value: Math.round(item.total),
  }));

  const monthData = (metrics?.expensesByMonth ?? []).map(item => ({
    month: item.month,
    total: Math.round(item.total),
  }));

  const statusMap: Record<string, number> = {};
  (reimbursements.data ?? []).forEach(reimbursement => {
    statusMap[reimbursement.status] = (statusMap[reimbursement.status] ?? 0) + 1;
  });
  const statusData = Object.entries(statusMap).map(([status, quantity]) => ({
    name: statusLabel[status as ReimbursementStatus] ?? status,
    value: quantity,
  }));

  const recent = (reimbursements.data ?? []).slice(0, 6);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Olá, {user?.name.split(" ")[0]} 👋</p>
        <h1 className="text-2xl font-semibold tracking-tight">Visão geral</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total solicitado" value={formatBRL(metrics?.totalRequested)} icon={DollarSign} tone="primary" hint={isEmployee ? "Suas solicitações" : "Todas as solicitações"} />
        <MetricCard label="Total aprovado" value={formatBRL(metrics?.totalApproved)} icon={CheckCircle2} tone="info" hint="Pronto p/ pagamento" />
        <MetricCard label="Total pago" value={formatBRL(metrics?.totalPaid)} icon={TrendingUp} tone="success" hint="Reembolsado a colaboradores" />
        <MetricCard label="Pendentes" value={String(metrics?.pendingQuantity ?? 0)} icon={Clock} tone="warning" hint="Aguardando análise" />
        <MetricCard label="Reprovadas" value={String(metrics?.rejectedQuantity ?? 0)} icon={XCircle} tone="destructive" hint="Necessitam correção" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5 shadow-card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Gastos por mês</p>
              <p className="text-lg font-semibold">Evolução mensal</p>
            </div>
            <BarChart3 className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="h-72">
            {monthData.length ? (
              <ResponsiveContainer>
                <BarChart data={monthData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => formatBRL(value)} cursor={{ fill: "oklch(0.95 0.03 258)" }} />
                  <Bar dataKey="total" fill="oklch(0.52 0.18 258)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="Sem dados mensais" description="Os gráficos aparecem após as primeiras solicitações." />
            )}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <p className="text-sm font-medium text-muted-foreground">Por categoria</p>
          <p className="mb-2 text-lg font-semibold">Distribuição</p>
          <div className="h-64">
            {catData.length ? (
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={catData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                    {catData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatBRL(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="Sem categorias" />
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <p className="text-sm font-medium text-muted-foreground">Status das solicitações</p>
          <p className="mb-2 text-lg font-semibold">Distribuição por status</p>
          <div className="h-64">
            {statusData.length ? (
              <ResponsiveContainer>
                <BarChart data={statusData} layout="vertical" margin={{ left: 50 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip />
                  <Bar dataKey="value" fill="oklch(0.65 0.13 230)" radius={[0, 6, 6, 0]} />
                  <Legend />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="Sem status" />
            )}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-lg font-semibold">Solicitações recentes</p>
          </div>
          <div className="space-y-2">
            {recent.length ? recent.map(reimbursement => (
              <div key={reimbursement.id} className="flex items-center justify-between rounded-xl border bg-background px-4 py-3 hover:bg-muted/50">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{reimbursement.title}</p>
                  <p className="text-xs text-muted-foreground">{reimbursement.requester.name} · {formatDate(reimbursement.expenseDate)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold">{formatBRL(reimbursement.amount)}</span>
                  <StatusBadge status={reimbursement.status} />
                </div>
              </div>
            )) : (
              <EmptyState title="Nenhuma solicitação recente" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
