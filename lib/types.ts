// Domain types for multi-tenant scan-to-pay.

export type Locale = "zh-CN" | "ja-JP" | "en-US" | "ne-NP";

export type PaymentStatus =
  | "processing"
  | "succeeded"
  | "failed"
  | "awaiting_school_confirmation";

export type PaymentMethodCode =
  | "alipay"
  | "wechat_pay"
  | "credit_card"
  | "unionpay"
  | "jp_bank_transfer";

export type PaymentCategory =
  | "tuition"
  | "application"
  | "dormitory"
  | "textbook"
  | "other";

export interface SchoolBranch {
  id: string;
  name: string;
  address?: string;
}

export interface ReceivingAccount {
  id: string;
  schoolId: string;
  method: PaymentMethodCode;
  /** Human-readable label shown in admin, e.g. "学校三菱UFJ账户". */
  label: string;
  /** Method-specific fields. Bank: {bankName, branchName, accountType, accountNumber, accountName, swiftCode}. Alipay/WeChat/UnionPay: {merchantId, merchantName}. Card: {provider, merchantName}. */
  details: Record<string, string>;
  enabled: boolean;
}

export interface School {
  id: string;
  /** URL slug, e.g. "tokyo-int". Must be unique. */
  code: string;
  nameZh: string;
  nameJa: string;
  nameEn?: string;
  logoUrl?: string;
  address?: string;
  financeEmail: string;
  financePhone?: string;
  /** Public deploy URL the QR encodes. Empty means use window.location.origin (dev only). */
  publicBaseUrl?: string;
  branches: SchoolBranch[];
  receivingAccounts: ReceivingAccount[];
  description?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  paymentNumber: string;
  schoolId: string;
  branchId?: string;
  amount: number; // JPY
  currency: "JPY";
  category: PaymentCategory;
  payerName: string;
  studentNumber?: string;
  contact?: string;
  note?: string;
  method: PaymentMethodCode;
  status: PaymentStatus;
  providerName: string;
  providerSessionId?: string;
  providerTransactionId?: string;
  /** Which receiving account this payment was settled into. */
  receivingAccountId?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Receipt {
  id: string;
  receiptNumber: string;
  paymentId: string;
  schoolId: string;
  branchId?: string;
  amount: number;
  currency: "JPY";
  category: PaymentCategory;
  payerName: string;
  studentNumber?: string;
  note?: string;
  method: PaymentMethodCode;
  paidAt: string;
}

export interface PaymentMethodOption {
  code: PaymentMethodCode;
  nameZh: string;
  nameJa: string;
  description: string;
  enabled: boolean;
  badge?: "推荐" | "便利";
}
