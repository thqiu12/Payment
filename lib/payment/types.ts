import type { PaymentMethodCode, PaymentStatus } from "../types";

export interface CreateSessionInput {
  paymentId: string;
  amount: number;
  currency: "JPY";
  method: PaymentMethodCode;
  returnUrl: string;
  cancelUrl: string;
  /** Free-form metadata to forward to the provider — payer name, category, etc. */
  metadata?: Record<string, string>;
  /** Optional reference to an internal invoice; not used in scan-to-pay flow. */
  invoiceId?: string;
  /** Optional internal student id; not used in scan-to-pay flow. */
  studentId?: string;
}

export interface CreateSessionResult {
  providerSessionId: string;
  redirectUrl: string;
  expiresAt: string;
}

export interface VerifyStatusResult {
  status: PaymentStatus;
  providerTransactionId?: string;
  paidAt?: string;
  failureReason?: string;
}

export interface RefundInput {
  paymentId: string;
  providerTransactionId: string;
  amount?: number; // partial refund supported
  reason?: string;
}

export interface RefundResult {
  success: boolean;
  refundId?: string;
  message?: string;
}

export interface WebhookEvent {
  type: string;
  payload: unknown;
  signature?: string;
}

export interface PaymentProvider {
  /** Provider unique code: mock | stripe | gmo | sb_payment | alipay | wechat_pay | unionpay */
  readonly name: string;

  /** Which student-facing payment methods this provider can handle */
  readonly supportedMethods: PaymentMethodCode[];

  createPaymentSession(input: CreateSessionInput): Promise<CreateSessionResult>;

  verifyPaymentStatus(providerSessionId: string): Promise<VerifyStatusResult>;

  /** Server-side handler to be wired into a route, for webhook events from provider */
  handleWebhook(event: WebhookEvent): Promise<{ ok: boolean; message?: string }>;

  refundPayment(input: RefundInput): Promise<RefundResult>;
}
