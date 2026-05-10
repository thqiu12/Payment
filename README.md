# 留学缴费 · Ryugaku Pay

面向在日留学生的「扫码即可缴费」多学校 SaaS。学校在公告区张贴二维码海报；学生扫码后输入金额、姓名一键缴费；财务在管理后台实时查看所有支付记录、配置二维码与收款账户。

实际支付由外部持牌支付服务商完成（支付宝 / 微信 / Stripe / GMO 等）。本平台仅作为缴费入口、电子收据与对账中心。

## 主要能力

### 学生端（手机优先 · `/s/[schoolCode]`）
- 扫码后落地页 · 立即缴费按钮
- 单页支付：缴费类别 → 金额（带 CNY 参考）→ 学生姓名（必填）→ 学籍番号 / 联系方式（选填）→ 支付方式
- 多分校时先选校区
- 支付方式仅显示该学校已配置的可用方式
- 银行转账特殊流程：显示学校账户信息，标记「等待学校确认」状态
- 结果页 + 电子收据（可保存为 PDF）

### 学校管理后台（桌面优先 · `/admin/[schoolCode]`）
- **概览**：累计 / 本月收款、待确认笔数、按支付方式占比、最近 6 笔
- **支付记录**：搜索（姓名 / 学籍 / 交易号）+ 状态/方式过滤 + CSV 导出
- **支付详情**：支付者、交易、到账账户、收据；银行转账有「确认到账」按钮
- **二维码海报**：A4 可打印；指向 `${publicBaseUrl}/s/${schoolCode}`；未配置 publicBaseUrl 时亮起 localhost 警告
- **学校设置**：基本信息 / 公开访问 URL / 校区增删 / 收款账户增删（每种支付方式有专属字段模板）

### 多租户
- 每个学校独立 code（URL slug）、独立公开 URL、独立分校与收款账户
- 一个学校的支付不会出现在另一个学校的后台
- 学生选支付方式后，对应学校的收款账户会自动绑定到 payment 记录

## 路由

```
/                              演示主页 · 入口（学生扫码 / 学校后台）
/s/[schoolCode]                学生扫码落地
/s/[schoolCode]/pay            单页支付
/s/[schoolCode]/result/[id]    支付结果 + 电子收据
/admin                         学校选择
/admin/[schoolCode]            概览 dashboard
/admin/[schoolCode]/payments   支付记录
/admin/[schoolCode]/payments/[id]  支付详情
/admin/[schoolCode]/qr         二维码海报
/admin/[schoolCode]/settings   学校设置
```

## 数据模型

详见 [`db/schema.sql`](db/schema.sql)（完整版 9 表）。当前 MVP 实际持久化的核心子集：

```sql
schools (id, code, name_zh, name_ja, finance_email, public_base_url, created_at)
school_branches (id, school_id, name, address)
receiving_accounts (id, school_id, method, label, details_jsonb, enabled)

payments (
  id, payment_number, school_id, branch_id?,
  amount, currency, category,
  payer_name, student_number?, contact?, note?,
  method, status, provider_name, provider_session_id, provider_transaction_id,
  receiving_account_id, created_at, completed_at
)

receipts (id, receipt_number, payment_id, school_id, branch_id?, amount, ...)
```

学生不需要账户表 — 每次扫码都是一笔独立支付，按 `payer_name + student_number` 给学校对账。

MVP 演示版数据保存在浏览器 localStorage，刷新不丢；管理后台「重置演示数据」清回种子。

## 支付流程

```
学生扫码  →  /s/[schoolCode]/pay  →  「确认支付」
              │
              ├─ 1. store.createDirectPayment({ schoolCode, amount, payerName, ... })
              │      → 写入 payments，自动绑定该学校对应方式的 receiving_account_id
              │      → status = processing（银行转账则 awaiting_school_confirmation）
              │
              ├─ 2. provider.createPaymentSession({ paymentId, amount, method, returnUrl, metadata })
              │      → 返回 redirectUrl
              │      metadata 携带 payerName / studentNumber / schoolCode 给真实 provider
              │
              ├─ 3. 跳转外部持牌支付服务商完成支付
              │
              └─ 4. 回调 / webhook
                    → provider.verifyPaymentStatus()
                    → store.completePayment(paymentId, "succeeded")
                    → 创建 receipts
                    → 跳转 /s/[schoolCode]/result/[paymentId]
```

银行转账分支：学生看到学校账户信息（行 / 支店 / 账号 / 户名 / SWIFT）和参考备注，转账后等学校在后台「确认到账」按钮触发 `completePayment`。

## 支付 Provider 抽象

定义在 [`lib/payment/types.ts`](lib/payment/types.ts)：

```ts
interface PaymentProvider {
  readonly name: string;
  readonly supportedMethods: PaymentMethodCode[];
  createPaymentSession(input): Promise<{ providerSessionId; redirectUrl; expiresAt }>;
  verifyPaymentStatus(sessionId): Promise<{ status; providerTransactionId?; paidAt? }>;
  handleWebhook(event): Promise<{ ok; message? }>;
  refundPayment(input): Promise<{ success; refundId? }>;
}
```

第一版用 [`mockProvider`](lib/payment/mockProvider.ts) 模拟全流程。接入真实支付商时，新建 provider 文件并注册到 [`lib/payment/index.ts`](lib/payment/index.ts) 的 `providers` 字典即可，UI 不需要改动：

```ts
const providers: Record<string, PaymentProvider> = {
  mock: mockProvider,
  // stripe: stripeProvider,
  // gmo: gmoProvider,
  // sb_payment: sbPaymentProvider,
  // alipay: alipayProvider,
  // wechat_pay: wechatPayProvider,
};
```

## 二维码

每个学校的 QR 编码 `${school.publicBaseUrl}/s/${school.code}`：

- `publicBaseUrl` 在 admin 设置中编辑，例如 `https://pay.tokyo-int.ac.jp`
- 未配置时回退 `window.location.origin`，海报顶部弹出黄色警告条（"当前 QR 指向本地地址，手机扫码会无法打开"），并 CTA 到设置页
- 部署到生产 / 用 ngrok 临时域名后，配置 publicBaseUrl 即可正常扫码

## 启动

```bash
npm install
npm run dev          # http://localhost:3030
```

入口：

- [`/`](http://localhost:3030/) — 演示首页
- [`/admin`](http://localhost:3030/admin) — 学校管理后台（演示模式）
- [`/s/tokyo-int`](http://localhost:3030/s/tokyo-int) — 模拟扫码后的学生端

种子数据：
- 东京国际日本语学院（tokyo-int）— 新宿本校 + 横浜分校，5 种收款方式，7 笔历史支付
- 大阪日本语アカデミー（osaka-jp）— 梅田本校，3 种收款方式，3 笔历史支付

## 技术栈

- Next.js 14 App Router + React 18 + TypeScript
- Tailwind CSS 3
- React Context + localStorage 持久化（MVP；上线后替换为 Supabase / 自建 Postgres）
- lucide-react 图标
- qrcode（学校 QR 海报生成）

## 项目结构

```
ryugaku-pay/
├── app/
│   ├── layout.tsx                        # html / body / StoreProvider
│   ├── globals.css
│   ├── page.tsx                          # 演示首页（学生 vs 学校入口）
│   ├── s/[schoolCode]/
│   │   ├── layout.tsx                    # 手机端 mobile frame
│   │   ├── page.tsx                      # 学生落地
│   │   ├── pay/page.tsx                  # 单页支付
│   │   └── result/[id]/page.tsx          # 结果 + 收据
│   └── admin/
│       ├── page.tsx                      # 学校选择
│       └── [schoolCode]/
│           ├── layout.tsx                # AdminShell（侧栏 / 顶栏）
│           ├── page.tsx                  # 概览
│           ├── payments/
│           │   ├── page.tsx              # 支付记录
│           │   └── [id]/page.tsx         # 支付详情
│           ├── qr/page.tsx               # 二维码海报
│           └── settings/page.tsx         # 学校设置
├── components/
│   ├── TopBar.tsx                        # 学生端顶栏
│   ├── CategoryIcon.tsx
│   ├── PaymentMethodIcon.tsx
│   ├── AdminShell.tsx                    # 后台外壳
│   └── admin/
│       ├── StatCard.tsx
│       └── PaymentStatusBadge.tsx
├── lib/
│   ├── types.ts                          # 领域类型
│   ├── format.ts                         # 金额 / 日期格式化
│   ├── labels.ts                         # 状态文案
│   ├── mockData.ts                       # 2 学校 + 10 笔种子支付
│   ├── store.tsx                         # 全局状态 + localStorage 持久化
│   └── payment/                          # PaymentProvider 抽象 + mock 实现
└── db/
    └── schema.sql                        # Postgres / Supabase Schema 参考
```
