"use client";

import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  LayoutDashboard,
  ScanLine,
} from "lucide-react";
import { useStore } from "@/lib/store";

export default function HomePage() {
  const { state } = useStore();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <header className="text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[12px] text-slate-500">
            <GraduationCap size={14} />
            Ryugaku Pay · 留学缴费 SaaS Demo
          </div>
          <h1 className="mt-5 text-[28px] font-semibold tracking-tight text-slate-900 sm:text-[34px]">
            扫码即可缴纳学费的多学校缴费系统
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-[14px] leading-relaxed text-slate-600">
            学校生成专属二维码张贴在公告区；学生扫码后输入金额、姓名即可一键缴费；财务在后台实时查看所有支付记录。
            实际支付由外部持牌支付服务商完成（支付宝 / 微信 / Stripe / GMO 等）。
          </p>
        </header>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <EntryCard
            href={`/s/${state.schools[0]?.code ?? "tokyo-int"}`}
            icon={<ScanLine size={22} />}
            title="学生扫码体验"
            sub="模拟扫描二维码后看到的页面"
            tone="brand"
          />
          <EntryCard
            href="/admin"
            icon={<LayoutDashboard size={22} />}
            title="学校管理后台"
            sub="查看支付记录 / 管理二维码与收款账户"
            tone="dark"
          />
        </div>

        <section className="mt-10">
          <h2 className="px-1 text-[12px] font-semibold uppercase tracking-wide text-slate-500">
            演示学校（点击进入对应学生扫码页）
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {state.schools.map((s) => (
              <Link
                key={s.id}
                href={`/s/${s.code}`}
                className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft transition hover:border-brand-200 hover:bg-brand-50/30"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <GraduationCap size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[14.5px] font-semibold text-slate-900">
                      {s.nameZh}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10.5px] text-slate-500">
                      {s.code}
                    </span>
                  </div>
                  <div className="text-[12px] text-slate-500">
                    {s.nameJa}
                  </div>
                  <div className="mt-1.5 text-[11.5px] text-slate-400">
                    {s.branches.length} 个校区 ·{" "}
                    {s.receivingAccounts.filter((a) => a.enabled).length}{" "}
                    个收款账户
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="mt-1 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600"
                />
              </Link>
            ))}
          </div>
        </section>

        <footer className="mt-12 text-center text-[11.5px] text-slate-400">
          演示数据 · 不提供真实支付 · 实际支付接入持牌服务商
        </footer>
      </div>
    </main>
  );
}

function EntryCard({
  href,
  icon,
  title,
  sub,
  tone,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  sub: string;
  tone: "brand" | "dark";
}) {
  const cls =
    tone === "brand"
      ? "bg-gradient-to-br from-brand-600 to-brand-700 text-white"
      : "bg-slate-900 text-white";
  return (
    <Link
      href={href}
      className={`group flex items-center gap-4 rounded-2xl p-5 shadow-card transition active:scale-[0.99] ${cls}`}
    >
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/15">
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-[16px] font-semibold">{title}</div>
        <div className="text-[12px] text-white/75">{sub}</div>
      </div>
      <ArrowRight
        size={18}
        className="transition group-hover:translate-x-0.5"
      />
    </Link>
  );
}
