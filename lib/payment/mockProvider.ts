import type {
  CreateSessionInput,
  CreateSessionResult,
  PaymentProvider,
  RefundInput,
  RefundResult,
  VerifyStatusResult,
  WebhookEvent,
} from "./types";

const rid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const mockProvider: PaymentProvider = {
  name: "mock",
  supportedMethods: [
    "credit_card",
    "jp_bank_transfer",
    "alipay",
    "wechat_pay",
    "unionpay",
  ],

  async createPaymentSession(input: CreateSessionInput): Promise<CreateSessionResult> {
    const sessionId = rid("sess");
    // In a real provider this returns a hosted-checkout URL.
    // For mock we route to our internal /invoices/[id]/result page.
    const redirectUrl = `${input.returnUrl}?session=${sessionId}`;
    return {
      providerSessionId: sessionId,
      redirectUrl,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    };
  },

  async verifyPaymentStatus(providerSessionId: string): Promise<VerifyStatusResult> {
    // Mock: succeed deterministically. Real providers query their API.
    return {
      status: "succeeded",
      providerTransactionId: rid("txn"),
      paidAt: new Date().toISOString(),
    };
  },

  async handleWebhook(_event: WebhookEvent) {
    return { ok: true };
  },

  async refundPayment(_input: RefundInput): Promise<RefundResult> {
    return { success: true, refundId: rid("ref") };
  },
};
