"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { ChevronRight, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatDateTime, formatJPY } from "@/lib/format";
import { PaymentStatusBadge } from "@/components/admin/PaymentStatusBadge";
import { paymentCategoryLabel, paymentMethodLabel } from "@/lib/labels";
import { PaymentMethodIcon } from "@/components/PaymentMethodIcon";
import type { PaymentMethodCode, PaymentStatus } from "@/lib/types";

type StatusFilter = "all" | PaymentStatus;
type MethodFilter = "all" | PaymentMethodCode;

const STATUS_TABS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "succeeded", label: "成功" },
  { key: "awaiting_school_confirmation", label: "待确认" },
  { key: "processing", label: "处理中" },
  { key: "failed", label: "失败" },
];

export default function AdminPaymentsPage() {
  const params = useParams<{ schoolCode: string }>();
  const { getSchoolByCode, paymentsForSchool } = useStore();
  const school = getSchoolByCode(params.schoolCode);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [method, setMethod] = useState<MethodFilter>("all");

  const all = school ? paymentsForSchool(school.id) : [];
  const filtered = useMemo(() => {
    return all.filter((p) => {
      if (status !== "all" && p.status !== status) return false;
      if (method !== "all" && p.method !== method) return false;
      if (q.trim()) {
        const haystack = [
          p.payerName,
          p.studentNumber ?? "",
          p.paymentNumber,
          p.providerTransactionId ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [all, q, status, method]);

  if (!school) return null;

  const onExport = () => {
    const headers = [
      "时间",
      "学生姓名",
      "学籍番号",
      "类别",
      "金额(JPY)",
      "支付方式",
      "状态",
      "交易号",
      "支付编号",
    ];
    const rows = filtered.map((p) => [
      formatDateTime(p.completedAt ?? p.createdAt),
      p.payerName,
      p.studentNumber ?? "",
      paymentCategoryLabel[p.category],
      String(p.amount),
      paymentMethodLabel[p.method],
      p.status,
      p.providerTransactionId ?? "",
      p.paymentNumber,
    ]);
    const csv = [headers, ...rows]
      .map((r) =>
        r
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payments-${school.code}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900">支付记录</h1>
          <p className="text-[12.5px] text-slate-500">
            {filtered.length} 条 · 共 {all.length} 条
          </p>
        </div>
        <button
          onClick={onExport}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
        >
          导出 CSV
        </button>
      </header>

      {/* Filters */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-soft">
          <Search size={16} className="shrink-0 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索学生姓名、学籍番号、交易号、支付编号"
            className="w-full border-0 bg-transparent p-0 text-[13.5px] outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setStatus(t.key)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition ${
                status === t.key
                  ? "bg-brand-600 text-white"
                  : "bg-white text-slate-700 ring-1 ring-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="text-slate-500">支付方式</span>
          <button
            onClick={() => setMethod("all")}
            className={`rounded-full px-2.5 py-1 ${
              method === "all"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-700 ring-1 ring-slate-200"
            }`}
          >
            全部
          </button>
          {(["alipay", "wechat_pay", "credit_card", "unionpay", "jp_bank_transfer"] as PaymentMethodCode[]).map(
            (m) => (
              <button
                key={m}
                onClick={() => setMethod(m)}
                className={`rounded-full px-2.5 py-1 ${
                  method === m
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-700 ring-1 ring-slate-200"
                }`}
              >
                {paymentMethodLabel[m]}
              </button>
            ),
          )}
        </div>
      </section>

      {/* Table — desktop */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft md:block">
        <table className="w-full text-[13px]">
          <thead className="bg-slate-50 text-left text-[11.5px] font-medium text-slate-500">
            <tr>
              <th className="px-4 py-2.5">时间</th>
              <th className="px-4 py-2.5">学生</th>
              <th className="px-4 py-2.5">类别</th>
              <th className="px-4 py-2.5 text-right">金额</th>
              <th className="px-4 py-2.5">方式</th>
              <th className="px-4 py-2.5">状态</th>
              <th className="px-2 py-2.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 text-slate-600">
                  {formatDateTime(p.completedAt ?? p.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">
                    {p.payerName}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {p.studentNumber ?? "—"}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {paymentCategoryLabel[p.category]}
                </td>
                <td className="px-4 py-3 text-right font-semibold tabular text-slate-900">
                  {formatJPY(p.amount)}
                </td>
                <td className="px-4 py-3">
                  <div className="inline-flex items-center gap-1.5">
                    <PaymentMethodIcon code={p.method} size={20} />
                    <span className="text-slate-700">
                      {paymentMethodLabel[p.method]}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <PaymentStatusBadge status={p.status} />
                </td>
                <td className="px-2 py-3 text-right">
                  <Link
                    href={`/admin/${school.code}/payments/${p.id}`}
                    className="inline-flex items-center gap-0.5 rounded-md px-2 py-1 text-[12px] font-medium text-brand-700 hover:bg-brand-50"
                  >
                    详情 <ChevronRight size={12} />
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-[13px] text-slate-500"
                >
                  没有匹配的记录
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Cards — mobile */}
      <div className="space-y-2 md:hidden">
        {filtered.map((p) => (
          <Link
            key={p.id}
            href={`/admin/${school.code}/payments/${p.id}`}
            className="block rounded-2xl border border-slate-100 bg-white p-4 shadow-soft"
          >
            <div className="flex items-center gap-3">
              <PaymentMethodIcon code={p.method} size={32} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-[14px] font-semibold text-slate-900">
                    {p.payerName}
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
            </div>
          </Link>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl bg-white py-12 text-center text-[13px] text-slate-500">
            没有匹配的记录
          </div>
        )}
      </div>
    </div>
  );
}
