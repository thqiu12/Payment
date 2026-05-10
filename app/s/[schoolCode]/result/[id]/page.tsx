"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import {
  CheckCircle2,
  Clock4,
  Download,
  GraduationCap,
  Landmark,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { useStore } from "@/lib/store";
import { formatDateTime, formatJPY } from "@/lib/format";
import { paymentCategoryLabel, paymentMethodLabel } from "@/lib/labels";

export default function ResultPage() {
  const params = useParams<{ schoolCode: string; id: string }>();
  const { getSchoolByCode, getPayment, getReceiptByPayment } = useStore();
  const school = getSchoolByCode(params.schoolCode);
  const payment = getPayment(params.id);
  const receipt = getReceiptByPayment(params.id);

  if (!school) return notFound();

  if (!payment) {
    return (
      <main className="min-h-screen">
        <TopBar title="支付结果" back={`/s/${school.code}`} />
        <div className="px-6 py-16 text-center text-sm text-slate-500">
          找不到该笔支付记录。
          <div className="mt-4">
            <Link
              href={`/s/${school.code}`}
              className="text-brand-700 hover:underline"
            >
              返回首页
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const cfg = {
    succeeded: {
      icon: <CheckCircle2 size={36} />,
      bg: "bg-emerald-50 text-emerald-600",
      title: "支付成功",
      sub: "学校将很快确认到账，感谢您的缴费",
    },
    processing: {
      icon: <Clock4 size={36} />,
      bg: "bg-blue-50 text-blue-600",
      title: "支付处理中",
      sub: "支付服务商正在处理，请稍候",
    },
    failed: {
      icon: <XCircle size={36} />,
      bg: "bg-rose-50 text-rose-600",
      title: "支付失败",
      sub: "您可以重新发起支付",
    },
    awaiting_school_confirmation: {
      icon: <Clock4 size={36} />,
      bg: "bg-amber-50 text-amber-600",
      title: "等待学校确认",
      sub: "请按下方账户信息完成银行转账，学校确认后会出具正式收据",
    },
  }[payment.status];

  const account = payment.receivingAccountId
    ? school.receivingAccounts.find((a) => a.id === payment.receivingAccountId)
    : undefined;

  const onPrint = () => {
    if (typeof window !== "undefined") window.print();
  };

  return (
    <main className="min-h-screen pb-32">
      <TopBar title="支付结果" back={`/s/${school.code}`} />

      <section className="px-4 pt-3">
        <div className="rounded-2xl bg-white p-6 text-center shadow-soft">
          <div
            className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${cfg.bg}`}
          >
            {cfg.icon}
          </div>
          <h2 className="mt-4 text-[18px] font-semibold text-slate-900">
            {cfg.title}
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500">
            {cfg.sub}
          </p>
        </div>
      </section>

      {/* Bank transfer details — show for awaiting status */}
      {payment.status === "awaiting_school_confirmation" && account && (
        <section className="px-4 pt-4">
          <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-5">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-amber-900">
              <Landmark size={16} />
              请向以下学校账户转账
            </div>
            <dl className="mt-3 space-y-2 text-[13px]">
              {Object.entries(account.details).map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-3">
                  <dt className="shrink-0 text-amber-800/80">{labelFor(k)}</dt>
                  <dd className="text-right font-medium text-amber-950">{v}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-3 border-t border-amber-200/60 pt-2">
                <dt className="shrink-0 text-amber-800/80">转账金额</dt>
                <dd className="tabular text-right text-[15px] font-semibold text-amber-950">
                  {formatJPY(payment.amount)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="shrink-0 text-amber-800/80">备注</dt>
                <dd className="text-right text-amber-950">
                  {payment.payerName}
                  {payment.studentNumber ? ` / ${payment.studentNumber}` : ""}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      )}

      {/* Receipt for succeeded payments */}
      {receipt && (
        <section className="px-4 pt-4">
          <article className="overflow-hidden rounded-2xl bg-white shadow-card">
            <div className="bg-gradient-to-br from-brand-700 to-brand-800 px-5 pt-5 pb-4 text-white">
              <div className="flex items-center gap-2 text-[12px] text-white/85">
                <GraduationCap size={15} />
                <span>{school.nameZh}</span>
              </div>
              <div className="mt-2 text-[12px] text-white/75">支付金额</div>
              <div className="tabular text-[28px] font-semibold leading-tight">
                {formatJPY(receipt.amount)}
              </div>
              <div className="mt-2 text-[11.5px] text-white/80">
                已收款 · {formatDateTime(receipt.paidAt)}
              </div>
            </div>
            <div className="px-5 py-4 text-[13px]">
              <Row label="收据编号" value={receipt.receiptNumber} mono />
              <Row label="缴费类别" value={paymentCategoryLabel[receipt.category]} />
              <Row label="学生姓名" value={receipt.payerName} />
              {receipt.studentNumber && (
                <Row label="学籍番号" value={receipt.studentNumber} mono />
              )}
              <Row
                label="支付方式"
                value={paymentMethodLabel[receipt.method]}
              />
              {payment.providerTransactionId && (
                <Row
                  label="交易编号"
                  value={payment.providerTransactionId}
                  mono
                />
              )}
              {receipt.note && <Row label="备注" value={receipt.note} />}

              <div className="mt-3 flex items-start gap-2 border-t border-dashed border-slate-200 pt-3 text-[11px] leading-relaxed text-slate-500">
                <ShieldCheck
                  size={13}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
                <p>
                  本电子收据由学校财务系统出具，款项已由外部持牌支付服务商完成清算。如有疑问请联系{" "}
                  <span className="text-slate-700">{school.financeEmail}</span>
                  。
                </p>
              </div>
            </div>
          </article>
        </section>
      )}

      {!receipt && payment.status !== "awaiting_school_confirmation" && (
        <section className="px-4 pt-4">
          <div className="rounded-2xl bg-white p-5 shadow-soft">
            <Row label="支付金额" value={formatJPY(payment.amount)} bold />
            <Row label="缴费类别" value={paymentCategoryLabel[payment.category]} />
            <Row label="学生姓名" value={payment.payerName} />
            {payment.studentNumber && (
              <Row label="学籍番号" value={payment.studentNumber} mono />
            )}
            <Row label="支付方式" value={paymentMethodLabel[payment.method]} />
            <Row label="交易号" value={payment.paymentNumber} mono />
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-[440px] gap-2 border-t border-slate-200 bg-white/95 p-3 pb-[max(env(safe-area-inset-bottom),12px)] backdrop-blur">
        {receipt && (
          <button
            onClick={onPrint}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3.5 text-[14px] font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download size={16} />
            保存收据
          </button>
        )}
        <Link
          href={`/s/${school.code}`}
          className="flex flex-1 items-center justify-center rounded-xl bg-brand-600 py-3.5 text-[14px] font-semibold text-white shadow-card hover:bg-brand-700"
        >
          完成
        </Link>
      </div>
    </main>
  );
}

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
function labelFor(k: string) {
  return BANK_LABELS[k] ?? k;
}

function Row({
  label,
  value,
  mono,
  bold,
}: {
  label: string;
  value: string;
  mono?: boolean;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-2.5 last:border-b-0">
      <span className="text-[12px] text-slate-500">{label}</span>
      <span
        className={`max-w-[60%] truncate text-right text-[13px] ${
          mono ? "font-mono text-[12px]" : ""
        } ${bold ? "tabular text-[15px] font-semibold text-slate-900" : "text-slate-900"}`}
      >
        {value}
      </span>
    </div>
  );
}
