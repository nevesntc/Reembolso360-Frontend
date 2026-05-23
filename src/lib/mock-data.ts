import type { PaymentOrder, ReimbursementRequest, User } from "@/types";

export const mockUsers: User[] = [
  { id: "u1", name: "Beatriz Albuquerque", email: "admin@demo.com", role: "ADMIN", department: "Administração Corporativa", active: true, createdAt: "2024-01-15T00:00:00" },
  { id: "u2", name: "Lucas Fernandes", email: "employee@demo.com", role: "EMPLOYEE", department: "Operações", active: true, createdAt: "2024-02-10T00:00:00" },
  { id: "u3", name: "Marina Costa", email: "hr@demo.com", role: "HR", department: "Recursos Humanos", active: true, createdAt: "2023-11-02T00:00:00" },
  { id: "u4", name: "Rafael Almeida", email: "manager@demo.com", role: "MANAGER", department: "Engenharia e Projetos", active: true, createdAt: "2023-08-20T00:00:00" },
  { id: "u5", name: "Juliana Rocha", email: "finance@demo.com", role: "FINANCE", department: "Controladoria Financeira", active: true, createdAt: "2023-05-12T00:00:00" },
];

export const mockReimbursements: ReimbursementRequest[] = [];
export const mockPayments: PaymentOrder[] = [];
