"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import {
  Building2,
  Check,
  Globe2,
  Plus,
  Trash2,
  Wallet,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { paymentMethodLabel } from "@/lib/labels";
import { PaymentMethodIcon } from "@/components/PaymentMethodIcon";
import type {
  PaymentMethodCode,
  ReceivingAccount,
  SchoolBranch,
} from "@/lib/types";

const METHODS: PaymentMethodCode[] = [
  "alipay",
  "wechat_pay",
  "credit_card",
  "unionpay",
  "jp_bank_transfer",
];

const FIELD_TEMPLATES: Record<PaymentMethodCode, { key: string; label: string; placeholder: string }[]> = {
  alipay: [
    { key: "merchantId", label: "商户号", placeholder: "如 20880001234567" },
    { key: "merchantName", label: "商户名称", placeholder: "学校英文 / 拼音名" },
  ],
  wechat_pay: [
    { key: "merchantId", label: "商户号", placeholder: "如 1900001234" },
  ],
  credit_card: [
    { key: "provider", label: "服务商", placeholder: "Stripe / GMO / SB Payment" },
    { key: "merchantName", label: "商户名称", placeholder: "学校英文 / 拼音名" },
  ],
  unionpay: [
    { key: "merchantId", label: "商户号", placeholder: "如 888001234567" },
  ],
  jp_bank_transfer: [
    { key: "bankName", label: "银行", placeholder: "三菱UFJ銀行" },
    { key: "branchName", label: "支店", placeholder: "新宿支店" },
    { key: "accountType", label: "账户类型", placeholder: "普通 / 当座" },
    { key: "accountNumber", label: "账号", placeholder: "1234567" },
    { key: "accountName", label: "户名", placeholder: "東京国際日本語学院" },
    { key: "swiftCode", label: "SWIFT (海外汇款)", placeholder: "BOTKJPJT" },
  ],
};

const rid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export default function AdminSettingsPage() {
  const params = useParams<{ schoolCode: string }>();
  const {
    getSchoolByCode,
    updateSchool,
    upsertReceivingAccount,
    deleteReceivingAccount,
    upsertBranch,
    deleteBranch,
  } = useStore();
  const school = getSchoolByCode(params.schoolCode);

  const [savedAt, setSavedAt] = useState<number | null>(null);
  const flash = () => {
    setSavedAt(Date.now());
    setTimeout(() => setSavedAt(null), 1500);
  };

  if (!school) return null;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[20px] font-semibold text-slate-900">学校设置</h1>
        <p className="text-[12.5px] text-slate-500">
          公开访问 URL 决定二维码海报指向的地址，更换收款账户立即对学生生效。
        </p>
      </header>

      {/* Basic info */}
      <Section
        icon={<Building2 size={16} />}
        title="基本信息"
        description="学校名称、联系方式与地址"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="中文名称"
            value={school.nameZh}
            onChange={(v) => {
              updateSchool(school.id, { nameZh: v });
              flash();
            }}
          />
          <Field
            label="日文名称"
            value={school.nameJa}
            onChange={(v) => {
              updateSchool(school.id, { nameJa: v });
              flash();
            }}
          />
          <Field
            label="财务邮箱"
            value={school.financeEmail}
            onChange={(v) => {
              updateSchool(school.id, { financeEmail: v });
              flash();
            }}
          />
          <Field
            label="财务电话"
            value={school.financePhone ?? ""}
            onChange={(v) => {
              updateSchool(school.id, { financePhone: v });
              flash();
            }}
          />
          <Field
            label="地址"
            value={school.address ?? ""}
            onChange={(v) => {
              updateSchool(school.id, { address: v });
              flash();
            }}
            full
          />
        </div>
      </Section>

      {/* Public URL */}
      <Section
        icon={<Globe2 size={16} />}
        title="公开访问 URL"
        description="二维码海报指向的地址。空值时使用浏览器当前域名（仅本地开发）。"
        rightSlot={
          savedAt ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600">
              <Check size={12} /> 已保存
            </span>
          ) : null
        }
      >
        <Field
          label="部署 URL"
          value={school.publicBaseUrl ?? ""}
          placeholder="https://pay.your-school.ac.jp"
          onChange={(v) => {
            updateSchool(school.id, { publicBaseUrl: v });
            flash();
          }}
          full
          mono
        />
        {school.publicBaseUrl && (
          <p className="mt-2 text-[11.5px] text-slate-500">
            二维码将编码：
            <span className="font-mono text-slate-700">
              {school.publicBaseUrl.replace(/\/+$/, "")}/s/{school.code}
            </span>
          </p>
        )}
      </Section>

      {/* Branches */}
      <Section
        icon={<Building2 size={16} />}
        title="校区"
        description="多校区时学生缴费会先选择校区"
        rightSlot={
          <button
            onClick={() => {
              upsertBranch(school.id, {
                id: rid("br"),
                name: "新校区",
                address: "",
              });
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[12px] font-medium text-white hover:bg-slate-800"
          >
            <Plus size={13} />
            添加校区
          </button>
        }
      >
        <ul className="space-y-2">
          {school.branches.map((b) => (
            <li
              key={b.id}
              className="rounded-xl border border-slate-200 bg-white p-3"
            >
              <div className="flex items-center gap-2">
                <BranchEditor
                  branch={b}
                  onSave={(next) => {
                    upsertBranch(school.id, next);
                    flash();
                  }}
                />
                <button
                  onClick={() => deleteBranch(school.id, b.id)}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="删除校区"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
          {school.branches.length === 0 && (
            <li className="rounded-xl bg-slate-50 p-4 text-center text-[12.5px] text-slate-500">
              尚未添加校区
            </li>
          )}
        </ul>
      </Section>

      {/* Receiving accounts */}
      <Section
        icon={<Wallet size={16} />}
        title="收款账户"
        description="每种支付方式对应该学校的商户号或银行账户。学生选择该方式时，款项会进入此账户。"
        rightSlot={
          <AddAccountButton
            onAdd={(method) => {
              const fields = FIELD_TEMPLATES[method];
              const details: Record<string, string> = {};
              fields.forEach((f) => (details[f.key] = ""));
              upsertReceivingAccount({
                id: rid("acc"),
                schoolId: school.id,
                method,
                label: `${paymentMethodLabel[method]} 账户`,
                details,
                enabled: true,
              });
            }}
          />
        }
      >
        <ul className="space-y-3">
          {school.receivingAccounts.map((a) => (
            <li
              key={a.id}
              className="rounded-2xl border border-slate-200 bg-white p-4"
            >
              <AccountEditor
                account={a}
                onSave={(next) => {
                  upsertReceivingAccount(next);
                  flash();
                }}
                onDelete={() => deleteReceivingAccount(a.id)}
              />
            </li>
          ))}
          {school.receivingAccounts.length === 0 && (
            <li className="rounded-2xl bg-slate-50 p-6 text-center text-[12.5px] text-slate-500">
              尚未配置收款账户。学生看不到任何支付方式，请尽快添加。
            </li>
          )}
        </ul>
      </Section>
    </div>
  );
}

function Section({
  icon,
  title,
  description,
  rightSlot,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-[14px] font-semibold text-slate-900">
            {icon}
            {title}
          </div>
          {description && (
            <p className="mt-0.5 text-[12px] text-slate-500">{description}</p>
          )}
        </div>
        {rightSlot}
      </header>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  full,
  mono,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  full?: boolean;
  mono?: boolean;
}) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="text-[11.5px] font-medium text-slate-600">{label}</span>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 ${
          mono ? "font-mono text-[12px]" : ""
        }`}
      />
    </label>
  );
}

function BranchEditor({
  branch,
  onSave,
}: {
  branch: SchoolBranch;
  onSave: (b: SchoolBranch) => void;
}) {
  return (
    <div className="grid flex-1 grid-cols-2 gap-2">
      <input
        value={branch.name}
        onChange={(e) => onSave({ ...branch, name: e.target.value })}
        placeholder="校区名"
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
      />
      <input
        value={branch.address ?? ""}
        onChange={(e) => onSave({ ...branch, address: e.target.value })}
        placeholder="地址（选填）"
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
      />
    </div>
  );
}

function AddAccountButton({
  onAdd,
}: {
  onAdd: (method: PaymentMethodCode) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[12px] font-medium text-white hover:bg-slate-800"
      >
        <Plus size={13} />
        添加收款账户
      </button>
      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
            tabIndex={-1}
            aria-label="close"
          />
          <ul className="absolute right-0 top-full z-20 mt-1 w-48 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lifted">
            {METHODS.map((m) => (
              <li key={m}>
                <button
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] hover:bg-slate-50"
                  onClick={() => {
                    onAdd(m);
                    setOpen(false);
                  }}
                >
                  <PaymentMethodIcon code={m} size={22} />
                  {paymentMethodLabel[m]}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function AccountEditor({
  account,
  onSave,
  onDelete,
}: {
  account: ReceivingAccount;
  onSave: (a: ReceivingAccount) => void;
  onDelete: () => void;
}) {
  const fields = FIELD_TEMPLATES[account.method];
  return (
    <div>
      <div className="flex items-center gap-3">
        <PaymentMethodIcon code={account.method} size={32} />
        <div className="min-w-0 flex-1">
          <div className="text-[12px] text-slate-500">
            {paymentMethodLabel[account.method]}
          </div>
          <input
            value={account.label}
            onChange={(e) => onSave({ ...account, label: e.target.value })}
            className="w-full border-0 bg-transparent p-0 text-[14px] font-semibold text-slate-900 outline-none focus:ring-0"
            placeholder="账户备注名"
          />
        </div>
        <label className="inline-flex items-center gap-1.5 text-[12px] text-slate-600">
          <input
            type="checkbox"
            checked={account.enabled}
            onChange={(e) => onSave({ ...account, enabled: e.target.checked })}
            className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          启用
        </label>
        <button
          onClick={onDelete}
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          aria-label="删除"
        >
          <Trash2 size={14} />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {fields.map((f) => (
          <Field
            key={f.key}
            label={f.label}
            value={account.details[f.key] ?? ""}
            placeholder={f.placeholder}
            mono={f.key.includes("Number") || f.key.includes("Code") || f.key === "merchantId"}
            onChange={(v) =>
              onSave({
                ...account,
                details: { ...account.details, [f.key]: v },
              })
            }
          />
        ))}
      </div>
    </div>
  );
}
