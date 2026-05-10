"use client";

import { useMemo, useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { CategoryIcon } from "@/components/CategoryIcon";
import { PaymentMethodIcon } from "@/components/PaymentMethodIcon";
import { useStore } from "@/lib/store";
import { mockPaymentMethods, SUGGESTED_AMOUNTS } from "@/lib/mockData";
import { paymentCategoryLabel } from "@/lib/labels";
import { formatCNY, formatJPY } from "@/lib/format";
import { getProvider } from "@/lib/payment";
import type { PaymentCategory, PaymentMethodCode } from "@/lib/types";

const CATEGORIES: PaymentCategory[] = [
  "tuition",
  "application",
  "dormitory",
  "textbook",
  "other",
];
const RATE_JPY_PER_CNY = 21.4;

export default function PayPage() {
  const params = useParams<{ schoolCode: string }>();
  const router = useRouter();
  const { getSchoolByCode, createDirectPayment, completePayment } = useStore();
  const school = getSchoolByCode(params.schoolCode);

  // Methods this school supports = methods that have at least one enabled receiving account
  const enabledMethodCodes = useMemo(() => {
    const set = new Set<PaymentMethodCode>();
    school?.receivingAccounts.forEach((a) => {
      if (a.enabled) set.add(a.method);
    });
    return set;
  }, [school?.receivingAccounts]);

  const availableMethods = useMemo(
    () =>
      mockPaymentMethods.filter(
        (m) => m.enabled && enabledMethodCodes.has(m.code),
      ),
    [enabledMethodCodes],
  );

  const [category, setCategory] = useState<PaymentCategory>("tuition");
  const [amountStr, setAmountStr] = useState("");
  const [payerName, setPayerName] = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [contact, setContact] = useState("");
  const [branchId, setBranchId] = useState<string | undefined>(
    school?.branches[0]?.id,
  );
  const [method, setMethod] = useState<PaymentMethodCode>(
    () => availableMethods[0]?.code ?? "alipay",
  );
  const [touched, setTouched] = useState(false);
  const [phase, setPhase] = useState<"form" | "processing">("form");

  if (!school) return notFound();

  const amount = useMemo(() => {
    const n = parseInt(amountStr.replace(/[^\d]/g, ""), 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [amountStr]);

  const cny = amount > 0 ? Math.round(amount / RATE_JPY_PER_CNY) : 0;
  const nameOk = payerName.trim().length >= 1;
  const amountOk = amount >= 1000;
  const canSubmit = nameOk && amountOk && phase === "form";

  const onSubmit = async () => {
    setTouched(true);
    if (!canSubmit) return;
    setPhase("processing");

    const { paymentId } = createDirectPayment({
      schoolCode: school.code,
      branchId,
      amount,
      category,
      payerName,
      studentNumber: studentNumber || undefined,
      contact: contact || undefined,
      method,
    });

    const provider = getProvider("mock");
    await provider.createPaymentSession({
      paymentId,
      amount,
      currency: "JPY",
      method,
      returnUrl: `/s/${school.code}/result/${paymentId}`,
      cancelUrl: `/s/${school.code}/pay`,
      metadata: {
        schoolCode: school.code,
        payerName,
        studentNumber: studentNumber || "",
        category,
      },
    });

    await new Promise((r) => setTimeout(r, 1800));

    // Bank transfer doesn't auto-complete — student needs school to confirm.
    if (method !== "jp_bank_transfer") {
      completePayment(paymentId, "succeeded");
    }
    router.replace(`/s/${school.code}/result/${paymentId}`);
  };

  return (
    <main className="flex min-h-screen flex-col">
      <TopBar
        title="缴费"
        subtitle={school.nameZh}
        back={`/s/${school.code}`}
      />

      <div className="flex-1 px-4 pt-3 pb-32">
        {/* Branch picker — only when more than one */}
        {school.branches.length > 1 && (
          <Section title="校区">
            <div className="grid grid-cols-2 gap-2">
              {school.branches.map((b) => {
                const active = branchId === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBranchId(b.id)}
                    className={`rounded-xl border bg-white px-3 py-2.5 text-left transition ${
                      active
                        ? "border-brand-500 ring-2 ring-brand-100"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="text-[13px] font-semibold text-slate-900">
                      {b.name}
                    </div>
                    {b.address && (
                      <div className="truncate text-[11px] text-slate-500">
                        {b.address}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </Section>
        )}

        {/* Category */}
        <Section title="缴费类别">
          <div className="grid grid-cols-5 gap-2">
            {CATEGORIES.map((c) => {
              const active = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border bg-white py-2.5 transition ${
                    active
                      ? "border-brand-500 ring-2 ring-brand-100"
                      : "border-slate-200"
                  }`}
                >
                  <CategoryIcon category={c} size={32} />
                  <span
                    className={`text-[11.5px] ${
                      active
                        ? "font-semibold text-brand-700"
                        : "text-slate-700"
                    }`}
                  >
                    {paymentCategoryLabel[c]}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>

        {/* Amount */}
        <Section title="缴费金额（日元）" required>
          <div className="rounded-2xl bg-white p-4 shadow-soft">
            <div className="flex items-baseline gap-2">
              <span className="text-[20px] font-semibold text-slate-400">
                ¥
              </span>
              <input
                inputMode="numeric"
                pattern="[0-9]*"
                value={
                  amountStr
                    ? Number(
                        amountStr.replace(/[^\d]/g, ""),
                      ).toLocaleString("ja-JP")
                    : ""
                }
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="请输入金额"
                className="tabular flex-1 border-0 bg-transparent p-0 text-[28px] font-semibold leading-none text-slate-900 outline-none placeholder:text-[20px] placeholder:font-normal placeholder:text-slate-300"
              />
            </div>
            <div className="mt-1.5 text-[12px] text-slate-500">
              {amount > 0 ? (
                <>约 {formatCNY(cny)} · 汇率参考 1 CNY ≈ ¥{RATE_JPY_PER_CNY}</>
              ) : (
                <>最低金额 ¥1,000</>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {SUGGESTED_AMOUNTS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAmountStr(String(a))}
                  className="rounded-full bg-slate-100 px-3 py-1 text-[12px] text-slate-700 hover:bg-slate-200"
                >
                  {formatJPY(a)}
                </button>
              ))}
            </div>
          </div>
          {touched && !amountOk && (
            <p className="mt-1.5 px-1 text-[12px] text-rose-600">
              请填写金额（至少 ¥1,000）
            </p>
          )}
        </Section>

        <Section title="学生姓名" required>
          <input
            value={payerName}
            onChange={(e) => setPayerName(e.target.value)}
            placeholder="请填写学生姓名（用于学校核对到账）"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-[14.5px] outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
          {touched && !nameOk && (
            <p className="mt-1.5 px-1 text-[12px] text-rose-600">
              请填写学生姓名
            </p>
          )}
        </Section>

        <Section title="学籍番号（选填）">
          <input
            value={studentNumber}
            onChange={(e) => setStudentNumber(e.target.value)}
            placeholder="例如 K2025-0421"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-[14.5px] outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </Section>

        <Section title="联系方式（选填）">
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="邮箱或手机，便于学校联系"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-[14.5px] outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </Section>

        <Section title="支付方式">
          {availableMethods.length === 0 ? (
            <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-[12.5px] text-rose-700">
              该学校尚未配置可用支付方式，请联系学校。
            </div>
          ) : (
            <div className="space-y-2">
              {availableMethods.map((m) => {
                const active = method === m.code;
                return (
                  <button
                    key={m.code}
                    type="button"
                    onClick={() => setMethod(m.code)}
                    className={`flex w-full items-center gap-3 rounded-2xl border bg-white p-3 text-left shadow-soft transition ${
                      active
                        ? "border-brand-500 ring-2 ring-brand-100"
                        : "border-transparent"
                    }`}
                  >
                    <PaymentMethodIcon code={m.code} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-semibold text-slate-900">
                          {m.nameZh}
                        </span>
                        {m.badge && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ring-1 ring-inset ${
                              m.badge === "推荐"
                                ? "bg-brand-50 text-brand-700 ring-brand-200"
                                : "bg-emerald-50 text-emerald-700 ring-emerald-200"
                            }`}
                          >
                            {m.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-[12px] text-slate-500">
                        {m.description}
                      </div>
                    </div>
                    <div
                      className={`grid h-5 w-5 place-items-center rounded-full border-2 ${
                        active
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {active && <CheckCircle2 size={14} />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Section>

        <div className="mt-3 space-y-2 px-1 text-[11.5px] leading-relaxed text-slate-500">
          <div className="flex items-start gap-2">
            <ShieldCheck size={14} className="mt-0.5 text-emerald-600" />
            <p>支付页面将跳转至外部持牌支付服务商，平台不储存银行卡信息。</p>
          </div>
          <div className="flex items-start gap-2">
            <CircleHelp size={14} className="mt-0.5" />
            <p>
              银行转账方式需要学校财务确认到账后才会生成正式收据。
            </p>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[440px] border-t border-slate-200 bg-white/95 p-3 pb-[max(env(safe-area-inset-bottom),12px)] backdrop-blur">
        <button
          onClick={onSubmit}
          disabled={!canSubmit || availableMethods.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 text-[15px] font-semibold text-white shadow-card transition hover:bg-brand-700 active:bg-brand-800 disabled:opacity-50"
        >
          {amount > 0 ? `确认支付 ${formatJPY(amount)}` : "确认支付"}
          <ArrowRight size={16} />
        </button>
      </div>

      {phase === "processing" && (
        <div className="fixed inset-0 z-40 mx-auto flex max-w-[440px] flex-col items-center justify-center bg-white/95 backdrop-blur">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <Lock size={26} />
          </div>
          <div className="mt-4 text-[15px] font-semibold text-slate-900">
            外部支付处理中
          </div>
          <div className="mt-1 max-w-[260px] text-center text-[12px] leading-relaxed text-slate-500">
            正在跳转至持牌支付服务商完成支付，请勿关闭页面…
          </div>
          <div className="mt-5 flex items-center gap-1.5">
            <span className="h-2 w-2 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-brand-500" />
          </div>
        </div>
      )}
    </main>
  );
}

function Section({
  title,
  required,
  children,
}: {
  title: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-5 first:mt-0">
      <h3 className="mb-2 px-1 text-[12.5px] font-semibold text-slate-700">
        {title}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </h3>
      {children}
    </section>
  );
}
