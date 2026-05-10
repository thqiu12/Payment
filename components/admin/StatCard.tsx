import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "success" | "warning";
}) {
  const ring =
    tone === "success"
      ? "ring-emerald-100"
      : tone === "warning"
        ? "ring-amber-100"
        : "ring-slate-100";
  const iconCls =
    tone === "success"
      ? "bg-emerald-50 text-emerald-600"
      : tone === "warning"
        ? "bg-amber-50 text-amber-600"
        : "bg-brand-50 text-brand-600";

  return (
    <div className={`rounded-2xl border border-slate-100 bg-white p-4 shadow-soft ring-1 ${ring}`}>
      <div className="flex items-start justify-between">
        <div className="text-[12px] font-medium text-slate-500">{label}</div>
        {icon && (
          <div className={`grid h-8 w-8 place-items-center rounded-lg ${iconCls}`}>
            {icon}
          </div>
        )}
      </div>
      <div className="mt-2 tabular text-[22px] font-semibold leading-tight text-slate-900">
        {value}
      </div>
      {hint && <div className="mt-1 text-[11.5px] text-slate-500">{hint}</div>}
    </div>
  );
}
