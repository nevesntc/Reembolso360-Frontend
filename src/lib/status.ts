import type {
  ApprovalAction,
  PaymentMethod,
  PaymentStatus,
  ReimbursementCategory,
  ReimbursementStatus,
} from "@/types";

export const categoryLabel: Record<ReimbursementCategory, string> = {
  PUBLIC_TRANSPORT: "Transporte público",
  UBER: "Uber/99",
  FOOD: "Alimentação",
  HOTEL: "Hospedagem",
  PARKING: "Estacionamento",
  MEDICAL_EXAM: "Exame admissional",
  TRAINING: "Treinamento",
  TECHNICAL_VISIT: "Visita técnica",
  OTHER: "Outros",
};

export const categoryOptions = Object.entries(categoryLabel).map(([value, label]) => ({
  value: value as ReimbursementCategory,
  label,
}));

export const statusLabel: Record<ReimbursementStatus, string> = {
  DRAFT: "Rascunho",
  SUBMITTED: "Enviado",
  UNDER_HR_REVIEW: "Em análise do RH",
  APPROVED_BY_HR: "Aprovado pelo RH",
  APPROVED_BY_MANAGER: "Aprovado pelo gestor",
  REJECTED: "Rejeitado",
  PAYMENT_PENDING: "Pagamento pendente",
  PAID: "Pago",
  CANCELLED: "Cancelado",
};

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  PENDING: "Pendente",
  PAID: "Pago",
  FAILED: "Falhou",
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  PIX: "PIX",
  BANK_TRANSFER: "Transferência bancária",
  CASH: "Dinheiro",
};

export const actionLabel: Record<ApprovalAction, string> = {
  CREATED: "Solicitação criada",
  UPDATED: "Rascunho atualizado",
  SUBMITTED: "Enviada para análise",
  CANCELLED: "Solicitação cancelada",
  HR_APPROVED: "Aprovada pelo RH",
  MANAGER_APPROVED: "Aprovada pelo gestor",
  REJECTED: "Solicitação rejeitada",
  PAYMENT_ORDER_CREATED: "Ordem de pagamento criada",
  PAYMENT_COMPLETED: "Pagamento concluído",
  RECEIPT_UPLOADED: "Comprovante anexado",
};

export type StatusTone = "success" | "warning" | "destructive" | "info" | "muted";

export const statusTone: Record<ReimbursementStatus, StatusTone> = {
  DRAFT: "muted",
  SUBMITTED: "info",
  UNDER_HR_REVIEW: "warning",
  APPROVED_BY_HR: "info",
  APPROVED_BY_MANAGER: "info",
  REJECTED: "destructive",
  PAYMENT_PENDING: "warning",
  PAID: "success",
  CANCELLED: "muted",
};

export const formatBRL = (value: number | string | null | undefined) =>
  Number(value ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("pt-BR");
};

export const formatDateTime = (iso: string | null | undefined) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
};
