export type UserRole = "EMPLOYEE" | "HR" | "MANAGER" | "FINANCE" | "ADMIN";
export type Role = UserRole;

export type ReimbursementCategory =
  | "PUBLIC_TRANSPORT"
  | "UBER"
  | "FOOD"
  | "HOTEL"
  | "PARKING"
  | "MEDICAL_EXAM"
  | "TRAINING"
  | "TECHNICAL_VISIT"
  | "OTHER";

export type ReimbursementStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_HR_REVIEW"
  | "APPROVED_BY_HR"
  | "APPROVED_BY_MANAGER"
  | "REJECTED"
  | "PAYMENT_PENDING"
  | "PAID"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED";
export type PaymentMethod = "PIX" | "BANK_TRANSFER" | "CASH";

export type ApprovalAction =
  | "CREATED"
  | "UPDATED"
  | "SUBMITTED"
  | "CANCELLED"
  | "HR_APPROVED"
  | "MANAGER_APPROVED"
  | "REJECTED"
  | "PAYMENT_ORDER_CREATED"
  | "PAYMENT_COMPLETED"
  | "RECEIPT_UPLOADED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string | null;
  active: boolean;
  createdAt: string;
  avatar?: string;
}

export interface AuthResponse {
  tokenType: "Bearer";
  accessToken: string;
  user: User;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  department?: string;
}

export interface ReimbursementRequest {
  id: string;
  requester: User;
  title: string;
  description: string;
  amount: number;
  category: ReimbursementCategory;
  status: ReimbursementStatus;
  expenseDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReimbursementPayload {
  title: string;
  description: string;
  amount: number;
  category: ReimbursementCategory;
  expenseDate: string;
}

export type UpdateReimbursementPayload = CreateReimbursementPayload;

export interface DecisionPayload {
  comment?: string;
}

export interface Receipt {
  id: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  uploadedAt: string;
}

export interface ApprovalHistory {
  id: string;
  actor: User;
  action: ApprovalAction;
  previousStatus: ReimbursementStatus | null;
  newStatus: ReimbursementStatus | null;
  comment: string | null;
  createdAt: string;
}

export interface PaymentOrder {
  id: string;
  reimbursementRequestId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
}

export interface CreatePaymentOrderPayload {
  paymentMethod: PaymentMethod;
}

export interface CategoryExpense {
  category: ReimbursementCategory;
  total: number;
}

export interface MonthlyExpense {
  month: string;
  total: number;
}

export interface DashboardSummary {
  totalRequested: number;
  totalApproved: number;
  totalPaid: number;
  pendingQuantity: number;
  rejectedQuantity: number;
  expensesByCategory: CategoryExpense[];
  expensesByMonth: MonthlyExpense[];
}

export interface TimelineEvent {
  id: string;
  date: string;
  actor: string;
  action: string;
  comment?: string | null;
}
