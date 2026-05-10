"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { notFound } from "next/navigation";
import {
  ChevronLeft,
  GraduationCap,
  LayoutDashboard,
  Printer,
  Receipt,
  Settings,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";

export function AdminShell({
  schoolCode,
  children,
}: {
  schoolCode: string;
  children: React.ReactNode;
}) {
  const { getSchoolByCode } = useStore();
  const school = getSchoolByCode(schoolCode);
  const pathname = usePathname();

  if (!school) return notFound();

  const base = `/admin/${school.code}`;
  const items = [
    { href: base, label: "概览", icon: LayoutDashboard, exact: true },
    { href: `${base}/payments`, label: "支付记录", icon: Receipt },
    { href: `${base}/qr`, label: "二维码海报", icon: Printer },
    { href: `${base}/settings`, label: "学校设置", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-[12px] text-slate-500 hover:text-slate-800"
          >
            <ChevronLeft size={14} />
            学校列表
          </Link>
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600">
              <GraduationCap size={16} />
            </div>
            <div>
              <div className="text-[13px] font-semibold leading-tight">
                {school.nameZh}
              </div>
              <div className="text-[10.5px] text-slate-500">
                {school.code} · 管理后台
              </div>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href={`/s/${school.code}`}
              target="_blank"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50"
            >
              查看学生页 ↗
            </Link>
            <span className="rounded-full bg-amber-50 px-2 py-1 text-[10.5px] font-medium text-amber-700 ring-1 ring-amber-200">
              演示模式
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar */}
        <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white md:block">
          <nav className="sticky top-14 px-3 py-4">
            <ul className="space-y-1">
              {items.map(({ href, label, icon: Icon, exact }) => {
                const active = exact
                  ? pathname === href
                  : pathname?.startsWith(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className={clsx(
                        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition",
                        active
                          ? "bg-brand-50 font-medium text-brand-700"
                          : "text-slate-700 hover:bg-slate-50",
                      )}
                    >
                      <Icon size={16} strokeWidth={active ? 2.4 : 1.8} />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Mobile horizontal nav */}
        <nav className="md:hidden order-first w-full border-b border-slate-200 bg-white">
          <ul className="flex gap-1 overflow-x-auto px-3 py-2 no-scrollbar">
            {items.map(({ href, label, icon: Icon, exact }) => {
              const active = exact
                ? pathname === href
                : pathname?.startsWith(href);
              return (
                <li key={href} className="shrink-0">
                  <Link
                    href={href}
                    className={clsx(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px]",
                      active
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-700",
                    )}
                  >
                    <Icon size={14} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-7">{children}</main>
      </div>
    </div>
  );
}
