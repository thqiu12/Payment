"use client";

import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  Receipt as ReceiptIcon,
  Users,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { formatJPY } from "@/lib/format";

export default function AdminPickerPage() {
  const { state, paymentsForSchool, resetDemo } = useStore();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-start justify-between gap-4">
          <div>
            <Link
              href="/"
              className="text-[12px] text-slate-500 hover:text-slate-800"
            >
              ← 返回首页
            </Link>
            <h1 className="mt-3 text-[22px] font-semibold tracking-tight text-slate-900">
              学校管理后台
            </h1>
            <p className="mt-1 text-[13px] text-slate-500">
              演示模式 · 实际部署需配置学校管理员账号登录
            </p>
          </div>
          <button
            onClick={() => {
              if (confirm("将所有学校 / 支付 / 设置恢复为初始演示数据？")) {
                resetDemo();
              }
            }}
            className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] text-slate-600 hover:bg-slate-50"
          >
            重置演示数据
          </button>
        </header>

        <ul className="mt-7 space-y-3">
          {state.schools.map((s) => {
            const payments = paymentsForSchool(s.id);
            const total = payments
              .filter((p) => p.status === "succeeded")
              .reduce((sum, p) => sum + p.amount, 0);
            return (
              <li key={s.id}>
                <Link
                  href={`/admin/${s.code}`}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:border-brand-200 hover:bg-brand-50/30"
                >
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <GraduationCap size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-semibold text-slate-900">
                        {s.nameZh}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10.5px] text-slate-500">
                        {s.code}
                      </span>
                    </div>
                    <div className="text-[12px] text-slate-500">
                      {s.nameJa}
                    </div>
                    <div className="mt-2 flex items-center gap-4 text-[12px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Users size={12} />
                        {s.branches.length} 个校区
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ReceiptIcon size={12} />
                        {payments.length} 笔记录
                      </span>
                      <span className="tabular text-slate-700">
                        累计 {formatJPY(total)}
                      </span>
                    </div>
                  </div>
                  <ArrowRight
                    size={18}
                    className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
