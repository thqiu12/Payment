import clsx from "clsx";
import type { PaymentStatus } from "@/lib/types";
import { paymentStatusLabel } from "@/lib/labels";

const styles: Record<PaymentStatus, string> = {
  processing: "bg-blue-50 text-blue-700 ring-blue-200",
  succeeded: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200",
  awaiting_school_confirmation: "bg-amber-50 text-amber-700 ring-amber-200",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={clsx(
        "inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
        styles[status],
      )}
    >
      {paymentStatusLabel[status]}
    </span>
  );
}
