"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

interface TopBarProps {
  title: string;
  back?: boolean | string;
  right?: ReactNode;
  subtitle?: string;
  variant?: "light" | "transparent";
}

export function TopBar({
  title,
  back = false,
  right,
  subtitle,
  variant = "light",
}: TopBarProps) {
  const router = useRouter();
  const bg =
    variant === "transparent"
      ? "bg-transparent"
      : "bg-white/95 backdrop-blur border-b border-slate-200";

  return (
    <header
      className={`sticky top-0 z-30 flex items-center gap-2 px-4 ${bg}`}
      style={{ paddingTop: "max(env(safe-area-inset-top), 0.5rem)" }}
    >
      <div className="flex h-12 w-full items-center gap-2">
        {back ? (
          typeof back === "string" ? (
            <Link
              href={back}
              className="grid h-9 w-9 place-items-center rounded-full text-slate-700 hover:bg-slate-100"
              aria-label="返回"
            >
              <ChevronLeft size={22} />
            </Link>
          ) : (
            <button
              onClick={() => router.back()}
              className="grid h-9 w-9 place-items-center rounded-full text-slate-700 hover:bg-slate-100"
              aria-label="返回"
            >
              <ChevronLeft size={22} />
            </button>
          )
        ) : (
          <div className="w-2" />
        )}
        <div className="flex-1 truncate text-center text-[15px] font-semibold text-slate-900">
          {title}
          {subtitle ? (
            <div className="text-[11px] font-normal text-slate-500">
              {subtitle}
            </div>
          ) : null}
        </div>
        <div className="flex h-9 min-w-9 items-center justify-end">{right}</div>
      </div>
    </header>
  );
}
