import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Wallet, Check, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { paymentService, reimbursementService } from "@/services/api";
import { formatBRL, formatDate, paymentMethodLabel, paymentStatusLabel } from "@/lib/status";
import { LoadingState, EmptyState, ErrorState } from "@/components/common/States";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_app/pagamentos")({
  component: Payments,
});

function Payments() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const payments = useQuery({ queryKey: ["payments"], queryFn: paymentService.list });
  const reimbursements = useQuery({ queryKey: ["reimbursements"], queryFn: reimbursementService.list });

  const markAsPaid = useMutation({
    mutationFn: paymentService.markAsPaid,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["payments"] }),
        queryClient.invalidateQueries({ queryKey: ["reimbursements"] }),
        queryClient.invalidateQueries({ queryKey: ["summary"] }),
      ]);
      toast.success("Pagamento marcado como concluído.");
    },
    onError: error => toast.error((error as Error).message),
  });

  const isLoading = payments.isLoading || reimbursements.isLoading;
  const isError = payments.isError || reimbursements.isError;
  const error = payments.error || reimbursements.error;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pagamentos</h1>
        <p className="text-sm text-muted-foreground">Gerencie as ordens de pagamento de reembolsos aprovados.</p>
      </div>

      {isLoading ? <LoadingState /> : isError ? (
        <ErrorState description={(error as Error).message} />
      ) : !payments.data?.length ? (
        <EmptyState icon={Wallet} title="Sem pagamentos no momento" description="Ordens aparecem aqui depois que o financeiro as gera." />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Solicitação</th>
                  <th className="px-4 py-3 font-medium">Colaborador</th>
                  <th className="px-4 py-3 font-medium">Valor</th>
                  <th className="px-4 py-3 font-medium">Método</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Criada</th>
                  <th className="px-4 py-3 font-medium">Pagamento</th>
                  <th className="px-4 py-3 font-medium text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.data.map(payment => {
                  const reimbursement = reimbursements.data?.find(item => item.id === payment.reimbursementRequestId);
                  return (
                    <tr key={payment.id} className="hover:bg-muted/40">
                      <td className="px-4 py-3">
                        <p className="font-medium">{reimbursement?.title ?? "Solicitação"}</p>
                        <p className="text-xs font-mono text-muted-foreground">{payment.reimbursementRequestId}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{reimbursement?.requester.name ?? "—"}</td>
                      <td className="px-4 py-3 font-semibold">{formatBRL(payment.amount)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{paymentMethodLabel[payment.paymentMethod]}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
                          payment.status === "PAID"
                            ? "bg-success/10 text-success ring-success/20"
                            : payment.status === "FAILED"
                              ? "bg-destructive/10 text-destructive ring-destructive/20"
                              : "bg-warning/15 text-warning-foreground ring-warning/30",
                        )}>
                          <span className={cn("h-1.5 w-1.5 rounded-full", payment.status === "PAID" ? "bg-success" : payment.status === "FAILED" ? "bg-destructive" : "bg-warning")} />
                          {paymentStatusLabel[payment.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(payment.createdAt)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{payment.paidAt ? formatDate(payment.paidAt) : "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          {payment.status === "PENDING" && hasRole("FINANCE", "ADMIN") && (
                            <button
                              onClick={() => markAsPaid.mutate(payment.id)}
                              disabled={markAsPaid.isPending}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-success px-3 py-1.5 text-xs font-medium text-success-foreground hover:opacity-90 disabled:opacity-60"
                            >
                              <Check className="h-3.5 w-3.5" /> Marcar como pago
                            </button>
                          )}
                          {reimbursement && (
                            <Link to="/reembolsos/$id" params={{ id: reimbursement.id }} className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent">
                              Detalhes <ChevronRight className="h-3.5 w-3.5" />
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
