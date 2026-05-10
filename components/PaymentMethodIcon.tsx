import type { PaymentMethodCode } from "@/lib/types";
import {
  Banknote,
  CreditCard,
  Globe2,
  Landmark,
  Store,
  Wallet,
} from "lucide-react";

interface Props {
  code: PaymentMethodCode;
  size?: number;
}

const map: Record<PaymentMethodCode, { label: string; bg: string; fg: string }> =
  {
    credit_card: { label: "Card", bg: "bg-slate-900", fg: "text-white" },
    alipay: { label: "支", bg: "bg-[#1677ff]", fg: "text-white" },
    wechat_pay: { label: "微", bg: "bg-[#07c160]", fg: "text-white" },
    unionpay: { label: "UP", bg: "bg-[#e21836]", fg: "text-white" },
    jp_bank_transfer: { label: "銀", bg: "bg-emerald-700", fg: "text-white" },
    overseas_remittance: { label: "送", bg: "bg-indigo-700", fg: "text-white" },
    konbini: { label: "コ", bg: "bg-orange-500", fg: "text-white" },
  };

export function PaymentMethodIcon({ code, size = 36 }: Props) {
  const c = map[code];
  // Branded text mark — clean and recognizable without copying logos
  return (
    <div
      className={`grid place-items-center rounded-xl font-semibold tracking-tight ${c.bg} ${c.fg}`}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {c.label}
    </div>
  );
}

export function PaymentMethodGlyph({ code }: { code: PaymentMethodCode }) {
  const Icon = (() => {
    switch (code) {
      case "credit_card":
        return CreditCard;
      case "alipay":
      case "wechat_pay":
        return Wallet;
      case "unionpay":
        return CreditCard;
      case "jp_bank_transfer":
        return Landmark;
      case "overseas_remittance":
        return Globe2;
      case "konbini":
        return Store;
      default:
        return Banknote;
    }
  })();
  return <Icon size={18} />;
}
