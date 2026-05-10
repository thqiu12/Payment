import type { PaymentProvider } from "./types";
import { mockProvider } from "./mockProvider";

// Future provider slots — wire up when SDK keys are available.
// import { stripeProvider } from "./stripeProvider";
// import { gmoProvider } from "./gmoProvider";
// import { sbPaymentProvider } from "./sbPaymentProvider";
// import { alipayProvider } from "./alipayProvider";
// import { wechatPayProvider } from "./wechatPayProvider";

const providers: Record<string, PaymentProvider> = {
  mock: mockProvider,
};

export const getProvider = (name = "mock"): PaymentProvider => {
  const p = providers[name];
  if (!p) throw new Error(`Unknown payment provider: ${name}`);
  return p;
};

export type { PaymentProvider } from "./types";
