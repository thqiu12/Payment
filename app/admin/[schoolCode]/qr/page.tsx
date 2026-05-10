"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import QRCode from "qrcode";
import {
  AlertTriangle,
  GraduationCap,
  Printer,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/lib/store";

export default function AdminQrPage() {
  const params = useParams<{ schoolCode: string }>();
  const { getSchoolByCode } = useStore();
  const school = getSchoolByCode(params.schoolCode);

  const [qrSvg, setQrSvg] = useState<string>("");
  const [qrUrl, setQrUrl] = useState<string>("");

  // Determine the URL the QR encodes:
  //   1. school.publicBaseUrl (configured in settings) — preferred for production
  //   2. window.location.origin — fallback for local dev (localhost — not scannable)
  useEffect(() => {
    if (!school) return;
    const base =
      (school.publicBaseUrl?.replace(/\/+$/, "") ||
        (typeof window !== "undefined" ? window.location.origin : "")) ?? "";
    const target = `${base}/s/${school.code}`;
    setQrUrl(target);
    QRCode.toString(target, {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    }).then(setQrSvg);
  }, [school]);

  if (!school) return null;

  const isLocalhost = /^https?:\/\/(localhost|127\.|0\.0\.0\.0|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(
    qrUrl,
  );

  const onPrint = () => {
    if (typeof window !== "undefined") window.print();
  };

  return (
    <div className="space-y-5 print:space-y-0">
      <header className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900">
            二维码海报
          </h1>
          <p className="text-[12.5px] text-slate-500">
            打印张贴在学校公告区，学生扫码即可缴费。
          </p>
        </div>
        <button
          onClick={onPrint}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-[13px] font-semibold text-white shadow-card hover:bg-brand-700"
        >
          <Printer size={15} />
          打印 / 保存为 PDF
        </button>
      </header>

      {/* Localhost warning */}
      {isLocalhost && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 print:hidden">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-amber-900">
                当前 QR 指向本地地址，手机扫码会无法打开
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-amber-900/80">
                目前编码：<span className="font-mono">{qrUrl}</span>
                <br />
                请前往「学校设置」配置「公开访问 URL」（部署后的域名 / ngrok 临时域名等），
                海报才能被实际扫描使用。
              </p>
              <Link
                href={`/admin/${school.code}/settings`}
                className="mt-3 inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-amber-700"
              >
                <Settings size={13} />
                前往学校设置
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Poster */}
      <article className="overflow-hidden rounded-3xl bg-white shadow-card print:rounded-none print:shadow-none">
        <div className="relative overflow-hidden bg-gradient-to-br from-brand-700 to-brand-800 px-10 pt-10 pb-8 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_60%)]" />
          <div className="relative flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-white/15 backdrop-blur">
              <GraduationCap size={24} />
            </div>
            <div>
              <div className="text-[12px] tracking-wide text-white/80">
                Ryugaku Pay · 留学缴费
              </div>
              <div className="text-[18px] font-semibold leading-tight">
                {school.nameZh}
              </div>
              <div className="text-[12px] text-white/70">{school.nameJa}</div>
            </div>
          </div>
          <h1 className="mt-7 text-[28px] font-semibold leading-tight">
            扫码即可缴纳学费
          </h1>
          <p className="mt-1 text-[14px] text-white/85">
            QRコードをスキャンしてお支払いください
          </p>
        </div>

        <div className="grid gap-8 px-10 py-9 md:grid-cols-[260px_1fr] md:items-center print:grid-cols-[260px_1fr]">
          <div className="mx-auto md:mx-0 print:mx-0">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-soft">
              <div
                className="aspect-square h-[240px] w-[240px]"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            </div>
            <div className="mt-2 break-all text-center text-[10px] text-slate-400 md:text-left print:text-left">
              {qrUrl || "—"}
            </div>
          </div>

          <ol className="space-y-3">
            <PosterStep
              n={1}
              title="打开手机相机扫描二维码"
              sub="カメラでQRコードをスキャン"
            />
            <PosterStep
              n={2}
              title="点击「立即缴费」"
              sub="「お支払い」をタップ"
            />
            <PosterStep
              n={3}
              title="输入金额、姓名、学籍番号"
              sub="金額・氏名・学籍番号を入力"
            />
            <PosterStep
              n={4}
              title="选支付宝 / 微信 / 信用卡 等支付"
              sub="Alipay / WeChat / カード等で決済"
            />
          </ol>
        </div>

        <div className="grid gap-4 border-t border-slate-100 px-10 py-6 text-[12.5px] text-slate-600 md:grid-cols-2 print:grid-cols-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              财务联系
            </div>
            <div className="mt-1.5 space-y-0.5">
              <div>{school.financeEmail}</div>
              {school.financePhone && <div>{school.financePhone}</div>}
              {school.address && (
                <div className="text-slate-500">{school.address}</div>
              )}
            </div>
          </div>
          <div className="flex items-start gap-2 text-slate-500">
            <ShieldCheck
              size={15}
              className="mt-0.5 shrink-0 text-emerald-600"
            />
            <p className="leading-relaxed">
              本平台仅作为缴费入口与电子收据，
              <span className="text-slate-700">
                实际支付由外部持牌支付服务商完成
              </span>
              （支付宝 / 微信 / Stripe / GMO 等）。
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}

function PosterStep({
  n,
  title,
  sub,
}: {
  n: number;
  title: string;
  sub: string;
}) {
  return (
    <li className="flex items-start gap-3">
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-600 text-[13px] font-semibold text-white">
        {n}
      </div>
      <div>
        <div className="text-[15px] font-semibold text-slate-900">{title}</div>
        <div className="text-[12px] text-slate-500">{sub}</div>
      </div>
    </li>
  );
}
