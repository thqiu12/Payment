"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import {
  ArrowRight,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/lib/store";

export default function StudentLandingPage() {
  const params = useParams<{ schoolCode: string }>();
  const { getSchoolByCode } = useStore();
  const school = getSchoolByCode(params.schoolCode);

  if (!school) return notFound();

  return (
    <main className="relative flex min-h-screen flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-700 to-brand-800 px-6 pt-12 pb-10 text-white">
        <div className="absolute inset-x-0 top-0 h-48 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_60%)]" />
        <div className="relative">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 backdrop-blur">
              <GraduationCap size={22} />
            </div>
            <div className="text-[12px] text-white/85">
              留学缴费 · Ryugaku Pay
            </div>
          </div>

          <h1 className="mt-7 text-[24px] font-semibold leading-snug">
            欢迎缴纳学费
          </h1>
          <div className="mt-1.5 text-[14px] text-white/85">
            {school.nameZh}
          </div>
          <div className="text-[12px] text-white/65">{school.nameJa}</div>

          {school.branches.length > 1 && (
            <div className="mt-2 text-[11.5px] text-white/70">
              共 {school.branches.length} 个校区可选
            </div>
          )}

          <Link
            href={`/s/${school.code}/pay`}
            className="mt-7 flex items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-[15px] font-semibold text-brand-700 shadow-card transition hover:bg-white/95 active:bg-white/90"
          >
            立即缴费
            <ArrowRight size={18} />
          </Link>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11.5px] text-white/80">
            <ShieldCheck size={13} />
            实际支付由外部持牌支付服务商完成
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-5 pt-7">
        <h2 className="px-1 text-[13px] font-semibold text-slate-500">
          缴费流程（约 1 分钟）
        </h2>
        <ol className="mt-3 space-y-2.5">
          <Step n={1} title="输入金额" desc="选择缴费类别并填写金额" />
          <Step n={2} title="备注姓名" desc="填写学生姓名，便于学校核对到账" />
          <Step n={3} title="选择支付方式" desc="支付宝 / 微信 / 信用卡 / 银联 / 银行转账" />
          <Step n={4} title="完成支付" desc="跳转外部支付，返回后获取电子收据" />
        </ol>
      </section>

      {/* School info */}
      <section className="px-5 pt-6">
        <div className="rounded-2xl bg-white p-4 shadow-soft">
          <h3 className="text-[13px] font-semibold text-slate-900">
            学校信息
          </h3>
          <ul className="mt-2.5 space-y-2 text-[13px]">
            {school.address && (
              <li className="flex items-start gap-2 text-slate-700">
                <MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" />
                <span>{school.address}</span>
              </li>
            )}
            <li className="flex items-start gap-2 text-slate-700">
              <Mail size={15} className="mt-0.5 shrink-0 text-slate-400" />
              <a
                href={`mailto:${school.financeEmail}`}
                className="text-slate-700 hover:text-brand-700"
              >
                {school.financeEmail}
              </a>
            </li>
            {school.financePhone && (
              <li className="flex items-start gap-2 text-slate-700">
                <Phone size={15} className="mt-0.5 shrink-0 text-slate-400" />
                <a
                  href={`tel:${school.financePhone.replace(/[^+0-9]/g, "")}`}
                  className="text-slate-700 hover:text-brand-700"
                >
                  {school.financePhone}
                </a>
              </li>
            )}
          </ul>
        </div>
      </section>

      <section className="px-5 py-7">
        <div className="flex items-start gap-2 rounded-2xl border border-slate-100 bg-white p-4 text-[12px] leading-relaxed text-slate-600">
          <Lock size={14} className="mt-0.5 shrink-0 text-emerald-600" />
          <p>
            本平台仅提供学校缴费入口与电子收据服务，
            <span className="font-medium text-slate-800">
              实际支付由外部持牌支付服务商完成
            </span>
            （支付宝 / 微信 / Stripe / GMO 等），平台不储存银行卡及账户信息。
          </p>
        </div>
      </section>
    </main>
  );
}

function Step({
  n,
  title,
  desc,
}: {
  n: number;
  title: string;
  desc: string;
}) {
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-white p-3.5 shadow-soft">
      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-[12px] font-semibold text-brand-700">
        {n}
      </div>
      <div>
        <div className="text-[13.5px] font-semibold text-slate-900">{title}</div>
        <div className="text-[12px] text-slate-500">{desc}</div>
      </div>
    </li>
  );
}
