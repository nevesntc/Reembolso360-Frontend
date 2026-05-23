import axios from "axios";
import type {
  ApprovalHistory,
  AuthResponse,
  CreatePaymentOrderPayload,
  CreateReimbursementPayload,
  DashboardSummary,
  DecisionPayload,
  PaymentOrder,
  Receipt,
  RegisterPayload,
  ReimbursementRequest,
  UpdateReimbursementPayload,
  User,
} from "@/types";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";
export const AUTH_TOKEN_KEY = "reembolso360.token";
export const AUTH_USER_KEY = "reembolso360.user";

type ApiErrorPayload = {
  message?: string;
  fields?: Array<{ field: string; message: string }>;
};

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(config => {
  if (typeof window === "undefined") return config;

  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    const status = error.response?.status;
    const payload = error.response?.data as ApiErrorPayload | undefined;

    if (status === 401 && typeof window !== "undefined") {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    const fieldMessages = payload?.fields?.map(field => `${field.field}: ${field.message}`).join(" | ");
    const message =
      fieldMessages ||
      payload?.message ||
      error.message ||
      "Não foi possível concluir a operação. Tente novamente.";

    return Promise.reject(new Error(message));
  },
);

function persistSession(response: AuthResponse) {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_TOKEN_KEY, response.accessToken);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.user));
}

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>("/auth/login", { email, password });
    persistSession(data);
    return data;
  },

  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>("/auth/register", payload);
    persistSession(data);
    return data;
  },

  getMe: async (): Promise<User> => {
    const { data } = await api.get<User>("/auth/me");
    if (typeof window !== "undefined") {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data));
    }
    return data;
  },

  logout: () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  },
};

export const reimbursementService = {
  list: async (): Promise<ReimbursementRequest[]> => {
    const { data } = await api.get<ReimbursementRequest[]>("/reimbursements");
    return data;
  },

  get: async (id: string): Promise<ReimbursementRequest> => {
    const { data } = await api.get<ReimbursementRequest>(`/reimbursements/${id}`);
    return data;
  },

  create: async (payload: CreateReimbursementPayload): Promise<ReimbursementRequest> => {
    const { data } = await api.post<ReimbursementRequest>("/reimbursements", payload);
    return data;
  },

  update: async (id: string, payload: UpdateReimbursementPayload): Promise<ReimbursementRequest> => {
    const { data } = await api.put<ReimbursementRequest>(`/reimbursements/${id}`, payload);
    return data;
  },

  submit: async (id: string): Promise<ReimbursementRequest> => {
    const { data } = await api.post<ReimbursementRequest>(`/reimbursements/${id}/submit`);
    return data;
  },

  cancel: async (id: string, payload?: DecisionPayload): Promise<ReimbursementRequest> => {
    const { data } = await api.post<ReimbursementRequest>(`/reimbursements/${id}/cancel`, payload ?? {});
    return data;
  },

  hrApprove: async (id: string, payload?: DecisionPayload): Promise<ReimbursementRequest> => {
    const { data } = await api.post<ReimbursementRequest>(`/reimbursements/${id}/hr-approve`, payload ?? {});
    return data;
  },

  managerApprove: async (id: string, payload?: DecisionPayload): Promise<ReimbursementRequest> => {
    const { data } = await api.post<ReimbursementRequest>(`/reimbursements/${id}/manager-approve`, payload ?? {});
    return data;
  },

  reject: async (id: string, payload?: DecisionPayload): Promise<ReimbursementRequest> => {
    const { data } = await api.post<ReimbursementRequest>(`/reimbursements/${id}/reject`, payload ?? {});
    return data;
  },

  history: async (id: string): Promise<ApprovalHistory[]> => {
    const { data } = await api.get<ApprovalHistory[]>(`/reimbursements/${id}/history`);
    return data;
  },
};

export const receiptService = {
  upload: async (reimbursementId: string, file: File): Promise<Receipt> => {
    const form = new FormData();
    form.append("file", file);
    const { data } = await api.post<Receipt>(`/reimbursements/${reimbursementId}/receipts`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  list: async (reimbursementId: string): Promise<Receipt[]> => {
    const { data } = await api.get<Receipt[]>(`/reimbursements/${reimbursementId}/receipts`);
    return data;
  },

  download: async (receipt: Receipt): Promise<void> => {
    const { data } = await api.get<Blob>(`/receipts/${receipt.id}/download`, { responseType: "blob" });
    const url = window.URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = url;
    link.download = receipt.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

export const paymentService = {
  list: async (): Promise<PaymentOrder[]> => {
    const { data } = await api.get<PaymentOrder[]>("/payment-orders");
    return data;
  },

  createPaymentOrder: async (reimbursementId: string, payload: CreatePaymentOrderPayload): Promise<PaymentOrder> => {
    const { data } = await api.post<PaymentOrder>(`/reimbursements/${reimbursementId}/payment-order`, payload);
    return data;
  },

  markAsPaid: async (id: string): Promise<PaymentOrder> => {
    const { data } = await api.post<PaymentOrder>(`/payment-orders/${id}/mark-as-paid`);
    return data;
  },
};

export const userService = {
  list: async (): Promise<User[]> => {
    const { data } = await api.get<User[]>("/users");
    return data;
  },

  get: async (id: string): Promise<User> => {
    const { data } = await api.get<User>(`/users/${id}`);
    return data;
  },

  updateStatus: async (id: string, active: boolean): Promise<User> => {
    const { data } = await api.patch<User>(`/users/${id}/status`, { active });
    return data;
  },
};

export const dashboardService = {
  summary: async (): Promise<DashboardSummary> => {
    const { data } = await api.get<DashboardSummary>("/dashboard/summary");
    return data;
  },
};
