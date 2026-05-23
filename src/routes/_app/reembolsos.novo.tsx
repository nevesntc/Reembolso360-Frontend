import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Save, Send } from "lucide-react";
import { toast } from "sonner";
import { ReceiptUpload } from "@/components/common/ReceiptUpload";
import { categoryOptions } from "@/lib/status";
import { receiptService, reimbursementService } from "@/services/api";
import type { CreateReimbursementPayload, ReimbursementCategory } from "@/types";

export const Route = createFileRoute("/_app/reembolsos/novo")({
  component: NewReimb,
});

type FormState = {
  title: string;
  description: string;
  amount: string;
  category: ReimbursementCategory;
  expenseDate: string;
};

function NewReimb() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);
  const [form, setForm] = useState<FormState>({
    title: "",
    description: "",
    amount: "",
    category: "PUBLIC_TRANSPORT",
    expenseDate: "",
  });

  const mutation = useMutation({
    mutationFn: async (mode: "draft" | "send") => {
      const payload: CreateReimbursementPayload = {
        title: form.title.trim(),
        description: form.description.trim(),
        amount: Number(form.amount),
        category: form.category,
        expenseDate: form.expenseDate,
      };

      if (mode === "send" && files.length === 0) {
        throw new Error("Anexe ao menos um comprovante antes de enviar para análise.");
      }

      const created = await reimbursementService.create(payload);
      for (const file of files) {
        await receiptService.upload(created.id, file);
      }

      return mode === "send" ? reimbursementService.submit(created.id) : created;
    },
    onSuccess: async reimbursement => {
      await queryClient.invalidateQueries({ queryKey: ["reimbursements"] });
      await queryClient.invalidateQueries({ queryKey: ["summary"] });
      toast.success(reimbursement.status === "DRAFT" ? "Rascunho salvo com sucesso." : "Solicitação enviada para análise.");
      navigate({ to: "/reembolsos/$id", params: { id: reimbursement.id } });
    },
    onError: error => {
      toast.error((error as Error).message);
    },
  });

  const set = (key: keyof FormState) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(current => ({ ...current, [key]: event.target.value }));

  const submit = (mode: "draft" | "send") => (event: React.FormEvent) => {
    event.preventDefault();
    mutation.mutate(mode);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/reembolsos" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Voltar para reembolsos
      </Link>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Nova solicitação</h1>
        <p className="text-sm text-muted-foreground">Preencha os dados da despesa e anexe o comprovante.</p>
      </div>

      <form className="space-y-6" onSubmit={submit("send")}>
        <div className="space-y-4 rounded-2xl border bg-card p-6 shadow-card">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Título *</label>
            <input
              required
              value={form.title}
              onChange={set("title")}
              placeholder="Ex.: Almoço com cliente"
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-primary/20 focus:ring-2"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Descrição *</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={set("description")}
              placeholder="Detalhe o motivo, participantes e contexto da despesa"
              className="w-full rounded-lg border bg-background p-3 text-sm outline-none ring-primary/20 focus:ring-2"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Valor (R$) *</label>
              <input
                required
                min="0.01"
                type="number"
                step="0.01"
                value={form.amount}
                onChange={set("amount")}
                placeholder="0,00"
                className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-primary/20 focus:ring-2"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Categoria *</label>
              <select
                value={form.category}
                onChange={set("category")}
                className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-primary/20 focus:ring-2"
              >
                {categoryOptions.map(category => <option key={category.value} value={category.value}>{category.label}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Data da despesa *</label>
              <input
                required
                type="date"
                value={form.expenseDate}
                onChange={set("expenseDate")}
                className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-primary/20 focus:ring-2"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border bg-card p-6 shadow-card">
          <div>
            <p className="text-sm font-medium">Comprovante</p>
            <p className="text-xs text-muted-foreground">Anexe nota fiscal, recibo ou cupom.</p>
          </div>
          <ReceiptUpload files={files} onFilesChange={setFiles} disabled={mutation.isPending} />
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={submit("draft")}
            className="inline-flex h-11 items-center gap-2 rounded-lg border bg-background px-4 text-sm font-medium hover:bg-accent disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {mutation.isPending ? "Salvando..." : "Salvar rascunho"}
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            <Send className="h-4 w-4" /> {mutation.isPending ? "Enviando..." : "Enviar para análise"}
          </button>
        </div>
      </form>
    </div>
  );
}
