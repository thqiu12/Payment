"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Receipt as ReceiptIcon,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { formatDateTime, formatJPY } from "@/lib/format";
import {
  paymentCategoryLabel,
  paymentMethodLabel,
} from "@/lib/labels";
import { PaymentStatusBadge } from "@/components/admin/PaymentStatusBadge";
import { PaymentMethodIcon } from "@/components/PaymentMethodIcon";

const BANK_LABELS: Record<string, string> = {
  bankName: "银行",
  branchName: "支店",
  accountType: "账户类型",
  accountNumber: "账号",
  accountName: "户名",
  swiftCode: "SWIFT",
  merchantId: "商户号",
  merchantName: "商户名称",
  provider: "服务商",
};

export default function AdminPaymentDetailPage() {
  const params = useParams<{ schoolCode: string; id: string }>();
  const {
    getSchoolByCode,
    getPayment,
    getReceiptByPayment,
    completePayment,
  } = useStore();
  const school = getSchoolByCode(params.schoolCode);
  const payment = getPayment(params.id);
  const receipt = payment ? getReceiptByPayment(payment.id) : undefined;

  if (!school) return notFound();
  if (!payment) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-[13px] text-slate-500 shadow-soft">
        找不到该支付记录。
        <div className="mt-3">
          <Link
            href={`/admin/${school.code}/payments`}
            className="text-brand-700"
          >
            ← 返回支付记录
          </Link>
        </div>
      </div>
    );
  }

  const branch = payment.branchId
    ? school.branches.find((b) => b.id === payment.branchId)
    : undefined;
  const account = payment.receivingAccountId
    ? school.receivingAccounts.find((a) => a.id === payment.receivingAccountId)
    : undefined;

  return (
    <div className="space-y-5">
      <div>
        <Link
          href={`/admin/${school.code}/payments`}
          className="inline-flex items-center gap-1 text-[12px] text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft size={14} />
          返回支付记录
        </Link>
      </div>

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900">支付详情</h1>
          <p className="font-mono text-[12px] text-slate-500">
            {payment.paymentNumber}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <PaymentStatusBadge status={payment.status} />
          {payment.status === "awaiting_school_confirmation" && (
            <button
              onClick={() => completePayment(payment.id, "succeeded")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 size={14} />
              确认到账
            </button>
          )}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Main info */}
        <div className="space-y-4 lg:col-span-2">
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
            <div className="text-[12px] text-slate-500">支付金额</div>
            <div className="tabular text-[28px] font-semibold leading-tight text-slate-900">
              {formatJPY(payment.amount)}
            </div>
            <div className="mt-1 text-[12px] text-slate-500">
              {paymentCategoryLabel[payment.category]} ·{" "}
              {paymentMethodLabel[payment.method]}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
            <h3 className="text-[13px] font-semibold text-slate-900">
              支付者
            </h3>
            <dl className="mt-3 grid grid-cols-2 gap-y-3 text-[13px]">
              <Field label="学生姓名" value={payment.payerName} />
              <Field label="学籍番号" value={payment.studentNumber ?? "—"} mono />
              <Field label="联系方式" value={payment.contact ?? "—"} />
              <Field label="校区" value={branch?.name ?? "—"} />
            </dl>
            {payment.note && (
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-[12.5px] text-slate-700">
                <span className="text-slate-500">学生备注：</span>
                {payment.note}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
            <h3 className="text-[13px] font-semibold text-slate-900">交易</h3>
            <dl className="mt-3 grid grid-cols-2 gap-y-3 text-[13px]">
              <Field label="支付编号" value={payment.paymentNumber} mono />
              <Field
                label="交易号"
                value={payment.providerTransactionId ?? "—"}
                mono
              />
              <Field
                label="服务商会话"
                value={payment.providerSessionId ?? "—"}
                mono
              />
              <Field label="服务商" value={payment.providerName} />
              <Field label="发起时间" value={formatDateTime(payment.createdAt)} />
              <Field
                label="完成时间"
                value={
                  payment.completedAt
                    ? formatDateTime(payment.completedAt)
                    : "—"
                }
              />
            </dl>
          </section>
        </div>

        {/* Side */}
        <div className="space-y-4">
          {account && (
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-900">
                <Banknote size={15} />
                到账账户
              </div>
              <div className="mt-2 text-[12.5px] font-medium text-slate-700">
                {account.label}
              </div>
              <dl className="mt-3 space-y-1.5 text-[12.5px]">
                {Object.entries(account.details).map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-3">
                    <dt className="text-slate-500">{BANK_LABELS[k] ?? k}</dt>
                    <dd className="text-right font-medium text-slate-800">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-900">
              <ReceiptIcon size={15} />
              收据
            </div>
            {receipt ? (
              <>
                <div className="mt-2 font-mono text-[12.5px] text-slate-700">
                  {receipt.receiptNumber}
                </div>
                <div className="mt-1 text-[11.5px] text-slate-500">
                  开具于 {formatDateTime(receipt.paidAt)}
                </div>
                <Link
                  href={`/s/${school.code}/result/${payment.id}`}
                  target="_blank"
                  className="mt-3 inline-flex items-center justify-center rounded-lg bg-slate-900 px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-slate-800"
                >
                  打开学生收据 ↗
                </Link>
              </>
            ) : (
              <div className="mt-2 text-[12.5px] text-slate-500">
                尚未生成（{payment.status === "awaiting_school_confirmation" ? "等待确认到账后自动开具" : "—"}）
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-[11.5px] text-slate-500">{label}</dt>
      <dd
        className={`mt-0.5 truncate text-[13px] text-slate-900 ${
          mono ? "font-mono text-[12.5px]" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
