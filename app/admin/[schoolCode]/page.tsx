"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  ClipboardList,
  Clock4,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { formatDateTime, formatJPY } from "@/lib/format";
import { StatCard } from "@/components/admin/StatCard";
import { PaymentStatusBadge } from "@/components/admin/PaymentStatusBadge";
import { paymentCategoryLabel, paymentMethodLabel } from "@/lib/labels";
import { PaymentMethodIcon } from "@/components/PaymentMethodIcon";

export default function AdminDashboardPage() {
  const params = useParams<{ schoolCode: string }>();
  const { getSchoolByCode, paymentsForSchool } = useStore();
  const school = getSchoolByCode(params.schoolCode);
  if (!school) return null;
  const payments = paymentsForSchool(school.id);

  const succeeded = payments.filter((p) => p.status === "succeeded");
  const awaiting = payments.filter(
    (p) => p.status === "awaiting_school_confirmation",
  );
  const totalAmount = succeeded.reduce((s, p) => s + p.amount, 0);

  // Month-to-date
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const mtd = succeeded.filter((p) => p.completedAt && p.completedAt >= monthStart);
  const mtdAmount = mtd.reduce((s, p) => s + p.amount, 0);

  // By method
  const byMethod = new Map<string, { count: number; amount: number }>();
  for (const p of succeeded) {
    const cur = byMethod.get(p.method) ?? { count: 0, amount: 0 };
    cur.count += 1;
    cur.amount += p.amount;
    byMethod.set(p.method, cur);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[20px] font-semibold text-slate-900">概览</h1>
        <p className="text-[12.5px] text-slate-500">
          {school.nameZh} · 共 {payments.length} 笔支付记录
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="累计收款"
          value={formatJPY(totalAmount)}
          hint={`${succeeded.length} 笔成功`}
          icon={<Banknote size={16} />}
          tone="success"
        />
        <StatCard
          label="本月收款"
          value={formatJPY(mtdAmount)}
          hint={`${mtd.length} 笔`}
          icon={<CheckCircle2 size={16} />}
        />
        <StatCard
          label="待确认"
          value={awaiting.length}
          hint="银行转账待财务确认"
          icon={<Clock4 size={16} />}
          tone="warning"
        />
        <StatCard
          label="总笔数"
          value={payments.length}
          hint="包含全部状态"
          icon={<ClipboardList size={16} />}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-slate-900">
              最近支付
            </h2>
            <Link
              href={`/admin/${school.code}/payments`}
              className="inline-flex items-center gap-0.5 text-[12px] text-brand-700 hover:underline"
            >
              查看全部 <ArrowRight size={12} />
            </Link>
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {payments.slice(0, 6).map((p) => (
              <Link
                key={p.id}
                href={`/admin/${school.code}/payments/${p.id}`}
                className="flex items-center gap-3 py-3 transition hover:bg-slate-50/50"
              >
                <PaymentMethodIcon code={p.method} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[13.5px] font-medium text-slate-900">
                      {p.payerName}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {p.studentNumber ?? "—"}
                    </span>
                    <PaymentStatusBadge status={p.status} />
                  </div>
                  <div className="text-[11.5px] text-slate-500">
                    {paymentCategoryLabel[p.category]} ·{" "}
                    {paymentMethodLabel[p.method]} ·{" "}
                    {formatDateTime(p.completedAt ?? p.createdAt)}
                  </div>
                </div>
                <div className="tabular text-[14px] font-semibold text-slate-900">
                  {formatJPY(p.amount)}
                </div>
              </Link>
            ))}
            {payments.length === 0 && (
              <div className="py-8 text-center text-[13px] text-slate-500">
                还没有支付记录
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
          <h2 className="text-[14px] font-semibold text-slate-900">
            按支付方式
          </h2>
          <div className="mt-3 space-y-3">
            {[...byMethod.entries()].map(([method, agg]) => {
              const pct = totalAmount > 0 ? (agg.amount / totalAmount) * 100 : 0;
              return (
                <div key={method}>
                  <div className="flex items-center justify-between text-[12.5px]">
                    <div className="flex items-center gap-2">
                      <PaymentMethodIcon
                        code={method as never}
                        size={20}
                      />
                      <span className="text-slate-800">
                        {paymentMethodLabel[method as never]}
                      </span>
                    </div>
                    <div className="tabular text-slate-600">
                      {formatJPY(agg.amount)}
                      <span className="ml-1.5 text-[11px] text-slate-400">
                        ({agg.count})
                      </span>
                    </div>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {byMethod.size === 0 && (
              <div className="text-[12.5px] text-slate-500">暂无成功支付</div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
