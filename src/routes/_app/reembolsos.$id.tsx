import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowLeft, FileText, Download, CheckCircle2, XCircle, Ban, CreditCard, Wallet, Send, Pencil, Upload } from "lucide-react";
import { toast } from "sonner";
import { reimbursementService, receiptService, paymentService } from "@/services/api";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Timeline } from "@/components/common/Timeline";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/States";
import { ReceiptUpload } from "@/components/common/ReceiptUpload";
import { actionLabel, categoryLabel, categoryOptions, formatBRL, formatDate } from "@/lib/status";
import { useAuth } from "@/lib/auth";
import type { PaymentMethod, ReimbursementCategory, TimelineEvent } from "@/types";

export const Route = createFileRoute("/_app/reembolsos/$id")({
  component: Detail,
});

type ActionType = "submit" | "cancel" | "hr-approve" | "manager-approve" | "reject" | "payment-order" | "mark-paid";

type EditFormState = {
  title: string;
  description: string;
  amount: string;
  category: ReimbursementCategory;
  expenseDate: string;
};

function Detail() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const { user, hasRole } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<EditFormState | null>(null);
  const [files, setFiles] = useState<File[]>([]);

  const reimbursementQuery = useQuery({
    queryKey: ["reimbursement", id],
    queryFn: () => reimbursementService.get(id),
  });
  const historyQuery = useQuery({
    queryKey: ["reimbursement-history", id],
    queryFn: () => reimbursementService.history(id),
  });
  const receiptsQuery = useQuery({
    queryKey: ["receipts", id],
    queryFn: () => receiptService.list(id),
  });
  const paymentsQuery = useQuery({
    queryKey: ["payments"],
    queryFn: paymentService.list,
    enabled: hasRole("FINANCE", "ADMIN"),
  });

  const reimbursement = reimbursementQuery.data;
  const receipts = receiptsQuery.data ?? [];
  const paymentOrder = paymentsQuery.data?.find(order => order.reimbursementRequestId === id);

  const timeline = useMemo<TimelineEvent[]>(() => {
    return [...(historyQuery.data ?? [])]
      .reverse()
      .map(history => ({
        id: history.id,
        date: history.createdAt,
        actor: history.actor.name,
        action: actionLabel[history.action],
        comment: history.comment,
      }));
  }, [historyQuery.data]);

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["reimbursement", id] }),
      queryClient.invalidateQueries({ queryKey: ["reimbursements"] }),
      queryClient.invalidateQueries({ queryKey: ["reimbursement-history", id] }),
      queryClient.invalidateQueries({ queryKey: ["receipts", id] }),
      queryClient.invalidateQueries({ queryKey: ["payments"] }),
      queryClient.invalidateQueries({ queryKey: ["summary"] }),
    ]);
  };

  const actionMutation = useMutation({
    mutationFn: async ({ type, comment, paymentMethod }: { type: ActionType; comment?: string; paymentMethod?: PaymentMethod }) => {
      switch (type) {
        case "submit":
          return reimbursementService.submit(id);
        case "cancel":
          return reimbursementService.cancel(id, { comment });
        case "hr-approve":
          return reimbursementService.hrApprove(id, { comment });
        case "manager-approve":
          return reimbursementService.managerApprove(id, { comment });
        case "reject":
          return reimbursementService.reject(id, { comment });
        case "payment-order":
          await paymentService.createPaymentOrder(id, { paymentMethod: paymentMethod ?? "PIX" });
          return reimbursementService.get(id);
        case "mark-paid":
          if (!paymentOrder) throw new Error("Gere uma ordem de pagamento antes de marcar como pago.");
          await paymentService.markAsPaid(paymentOrder.id);
          return reimbursementService.get(id);
        default:
          throw new Error("Ação inválida.");
      }
    },
    onSuccess: async (_, variables) => {
      await invalidate();
      const messages: Record<ActionType, string> = {
        submit: "Solicitação enviada para análise.",
        cancel: "Solicitação cancelada.",
        "hr-approve": "Solicitação aprovada pelo RH.",
        "manager-approve": "Solicitação aprovada pelo gestor.",
        reject: "Solicitação rejeitada.",
        "payment-order": "Ordem de pagamento criada.",
        "mark-paid": "Pagamento marcado como concluído.",
      };
      toast.success(messages[variables.type]);
    },
    onError: error => toast.error((error as Error).message),
  });

  const editMutation = useMutation({
    mutationFn: async () => {
      if (!editForm) throw new Error("Dados de edição não encontrados.");
      return reimbursementService.update(id, {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        amount: Number(editForm.amount),
        category: editForm.category,
        expenseDate: editForm.expenseDate,
      });
    },
    onSuccess: async () => {
      setEditMode(false);
      await invalidate();
      toast.success("Rascunho atualizado.");
    },
    onError: error => toast.error((error as Error).message),
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (files.length === 0) throw new Error("Selecione ao menos um arquivo.");
      for (const file of files) {
        await receiptService.upload(id, file);
      }
    },
    onSuccess: async () => {
      setFiles([]);
      await invalidate();
      toast.success("Comprovante anexado.");
    },
    onError: error => toast.error((error as Error).message),
  });

  if (reimbursementQuery.isLoading) return <LoadingState />;
  if (reimbursementQuery.isError) return <ErrorState description={(reimbursementQuery.error as Error).message} />;
  if (!reimbursement) return <div className="text-sm text-muted-foreground">Solicitação não encontrada.</div>;

  const canEditDraft = user?.id === reimbursement.requester.id && reimbursement.status === "DRAFT";
  const canCancel = user?.id === reimbursement.requester.id && !["REJECTED", "PAID", "CANCELLED"].includes(reimbursement.status);
  const canSubmit = canEditDraft;
  const canHrReview = hasRole("HR", "ADMIN") && ["SUBMITTED", "UNDER_HR_REVIEW"].includes(reimbursement.status);
  const canManagerReview = hasRole("MANAGER", "ADMIN") && reimbursement.status === "APPROVED_BY_HR";
  const canCreatePaymentOrder =
    hasRole("FINANCE", "ADMIN") &&
    ["APPROVED_BY_MANAGER", "PAYMENT_PENDING"].includes(reimbursement.status) &&
    !paymentsQuery.isLoading &&
    !paymentOrder;
  const canMarkPaid = hasRole("FINANCE", "ADMIN") && paymentOrder?.status === "PENDING";

  const startEdit = () => {
    setEditForm({
      title: reimbursement.title,
      description: reimbursement.description,
      amount: String(reimbursement.amount),
      category: reimbursement.category,
      expenseDate: reimbursement.expenseDate,
    });
    setEditMode(true);
  };

  const askAndRun = (type: ActionType) => {
    if (type === "submit" && receipts.length === 0) {
      toast.error("Anexe ao menos um comprovante antes de enviar.");
      return;
    }

    let comment: string | undefined;
    if (type === "reject") {
      const value = window.prompt("Informe o motivo da reprovação:");
      if (value === null) return;
      comment = value;
    }

    if (type === "cancel") {
      const value = window.prompt("Comentário de cancelamento (opcional):");
      if (value === null) return;
      comment = value;
    }

    actionMutation.mutate({ type, comment });
  };

  const downloadReceipt = async (receiptId: string) => {
    const receipt = receipts.find(item => item.id === receiptId);
    if (!receipt) return;
    try {
      await receiptService.download(receipt);
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/reembolsos" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{reimbursement.title}</h1>
            <StatusBadge status={reimbursement.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            Solicitação <span className="font-mono">{reimbursement.id}</span> · criada em {formatDate(reimbursement.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canEditDraft && (
            <button onClick={startEdit} className="inline-flex h-10 items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium hover:bg-accent">
              <Pencil className="h-4 w-4" /> Editar rascunho
            </button>
          )}
          {canSubmit && (
            <button onClick={() => askAndRun("submit")} disabled={actionMutation.isPending} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
              <Send className="h-4 w-4" /> Enviar para análise
            </button>
          )}
          {canCancel && (
            <button onClick={() => askAndRun("cancel")} disabled={actionMutation.isPending} className="inline-flex h-10 items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium hover:bg-destructive/10 hover:text-destructive disabled:opacity-60">
              <Ban className="h-4 w-4" /> Cancelar
            </button>
          )}
          {canHrReview && (
            <>
              <button onClick={() => askAndRun("reject")} disabled={actionMutation.isPending} className="inline-flex h-10 items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium hover:bg-destructive/10 hover:text-destructive disabled:opacity-60">
                <XCircle className="h-4 w-4" /> Reprovar
              </button>
              <button onClick={() => actionMutation.mutate({ type: "hr-approve" })} disabled={actionMutation.isPending} className="inline-flex h-10 items-center gap-2 rounded-lg bg-success px-3 text-sm font-medium text-success-foreground hover:opacity-90 disabled:opacity-60">
                <CheckCircle2 className="h-4 w-4" /> Aprovar (RH)
              </button>
            </>
          )}
          {canManagerReview && (
            <>
              <button onClick={() => askAndRun("reject")} disabled={actionMutation.isPending} className="inline-flex h-10 items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium hover:bg-destructive/10 hover:text-destructive disabled:opacity-60">
                <XCircle className="h-4 w-4" /> Reprovar
              </button>
              <button onClick={() => actionMutation.mutate({ type: "manager-approve" })} disabled={actionMutation.isPending} className="inline-flex h-10 items-center gap-2 rounded-lg bg-success px-3 text-sm font-medium text-success-foreground hover:opacity-90 disabled:opacity-60">
                <CheckCircle2 className="h-4 w-4" /> Aprovar (Gestor)
              </button>
            </>
          )}
          {canCreatePaymentOrder && (
            <button onClick={() => actionMutation.mutate({ type: "payment-order", paymentMethod: "PIX" })} disabled={actionMutation.isPending} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
              <CreditCard className="h-4 w-4" /> Gerar ordem PIX
            </button>
          )}
          {canMarkPaid && (
            <button onClick={() => actionMutation.mutate({ type: "mark-paid" })} disabled={actionMutation.isPending} className="inline-flex h-10 items-center gap-2 rounded-lg bg-success px-3 text-sm font-medium text-success-foreground hover:opacity-90 disabled:opacity-60">
              <Wallet className="h-4 w-4" /> Marcar como pago
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border bg-card p-6 shadow-card">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Detalhes</h2>
            {editMode && editForm ? (
              <form
                className="mt-4 space-y-4"
                onSubmit={event => {
                  event.preventDefault();
                  editMutation.mutate();
                }}
              >
                <input
                  required
                  value={editForm.title}
                  onChange={event => setEditForm(current => current && { ...current, title: event.target.value })}
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-primary/20 focus:ring-2"
                />
                <textarea
                  required
                  rows={3}
                  value={editForm.description}
                  onChange={event => setEditForm(current => current && { ...current, description: event.target.value })}
                  className="w-full rounded-lg border bg-background p-3 text-sm outline-none ring-primary/20 focus:ring-2"
                />
                <div className="grid gap-4 sm:grid-cols-3">
                  <input
                    required
                    min="0.01"
                    type="number"
                    step="0.01"
                    value={editForm.amount}
                    onChange={event => setEditForm(current => current && { ...current, amount: event.target.value })}
                    className="h-11 rounded-lg border bg-background px-3 text-sm outline-none ring-primary/20 focus:ring-2"
                  />
                  <select
                    value={editForm.category}
                    onChange={event => setEditForm(current => current && { ...current, category: event.target.value as ReimbursementCategory })}
                    className="h-11 rounded-lg border bg-background px-3 text-sm outline-none ring-primary/20 focus:ring-2"
                  >
                    {categoryOptions.map(category => <option key={category.value} value={category.value}>{category.label}</option>)}
                  </select>
                  <input
                    required
                    type="date"
                    value={editForm.expenseDate}
                    onChange={event => setEditForm(current => current && { ...current, expenseDate: event.target.value })}
                    className="h-11 rounded-lg border bg-background px-3 text-sm outline-none ring-primary/20 focus:ring-2"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setEditMode(false)} className="h-10 rounded-lg border bg-background px-3 text-sm font-medium hover:bg-accent">
                    Cancelar edição
                  </button>
                  <button type="submit" disabled={editMutation.isPending} className="h-10 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
                    {editMutation.isPending ? "Salvando..." : "Salvar alterações"}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {[
                    ["Valor", <span className="text-lg font-semibold">{formatBRL(reimbursement.amount)}</span>],
                    ["Categoria", categoryLabel[reimbursement.category]],
                    ["Data da despesa", formatDate(reimbursement.expenseDate)],
                    ["Colaborador", reimbursement.requester.name],
                    ["Departamento", reimbursement.requester.department ?? "Sem departamento"],
                    ["Status", <StatusBadge status={reimbursement.status} />],
                  ].map(([label, value], index) => (
                    <div key={index}>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
                      <div className="mt-1 text-sm">{value}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-6">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Descrição</p>
                  <p className="mt-1 text-sm">{reimbursement.description}</p>
                </div>
              </>
            )}
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Comprovantes</h2>
              {receiptsQuery.isLoading && <span className="text-xs text-muted-foreground">Carregando...</span>}
            </div>
            <div className="mt-3 space-y-2">
              {receipts.length ? receipts.map(receipt => (
                <div key={receipt.id} className="flex items-center justify-between rounded-lg border bg-background px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <div>
                      <p className="text-sm font-medium">{receipt.fileName}</p>
                      <p className="text-xs text-muted-foreground">{receipt.fileType} · {formatDate(receipt.uploadedAt)}</p>
                    </div>
                  </div>
                  <button onClick={() => downloadReceipt(receipt.id)} className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
                    <Download className="h-4 w-4" /> Baixar
                  </button>
                </div>
              )) : (
                <EmptyState title="Nenhum comprovante anexado" description="Rascunhos precisam de comprovante para serem enviados." />
              )}
            </div>
            {canEditDraft && (
              <div className="mt-4 border-t pt-4">
                <ReceiptUpload files={files} onFilesChange={setFiles} disabled={uploadMutation.isPending} />
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => uploadMutation.mutate()}
                    disabled={uploadMutation.isPending || files.length === 0}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
                  >
                    <Upload className="h-4 w-4" /> {uploadMutation.isPending ? "Enviando..." : "Anexar comprovantes"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-card">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Histórico</h2>
          {historyQuery.isLoading ? <LoadingState /> : timeline.length ? <Timeline events={timeline} /> : <EmptyState title="Sem histórico" />}
        </div>
      </div>
    </div>
  );
}
