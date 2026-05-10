import type {
  Payment,
  PaymentMethodOption,
  Receipt,
  School,
} from "./types";

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

export const mockSchools: School[] = [
  {
    id: "sch_tokyo_int",
    code: "tokyo-int",
    nameZh: "东京国际日本语学院",
    nameJa: "東京国際日本語学院",
    nameEn: "Tokyo International Japanese Language Academy",
    address: "東京都新宿区西新宿2-8-1",
    financeEmail: "finance@tokyo-int.ac.jp",
    financePhone: "+81-3-1234-5678",
    publicBaseUrl: "",
    branches: [
      {
        id: "br_tokyo_main",
        name: "新宿本校",
        address: "東京都新宿区西新宿2-8-1",
      },
      {
        id: "br_tokyo_yokohama",
        name: "横浜分校",
        address: "横浜市西区みなとみらい1-1-1",
      },
    ],
    receivingAccounts: [
      {
        id: "acc_t_bank",
        schoolId: "sch_tokyo_int",
        method: "jp_bank_transfer",
        label: "三菱UFJ銀行 学校账户",
        details: {
          bankName: "三菱UFJ銀行",
          branchName: "新宿支店",
          accountType: "普通",
          accountNumber: "1234567",
          accountName: "東京国際日本語学院",
          swiftCode: "BOTKJPJT",
        },
        enabled: true,
      },
      {
        id: "acc_t_alipay",
        schoolId: "sch_tokyo_int",
        method: "alipay",
        label: "学校支付宝商户",
        details: {
          merchantId: "20880001234567",
          merchantName: "Tokyo International Academy",
        },
        enabled: true,
      },
      {
        id: "acc_t_wechat",
        schoolId: "sch_tokyo_int",
        method: "wechat_pay",
        label: "学校微信支付商户",
        details: { merchantId: "1900001234" },
        enabled: true,
      },
      {
        id: "acc_t_card",
        schoolId: "sch_tokyo_int",
        method: "credit_card",
        label: "Stripe 商户",
        details: {
          provider: "Stripe",
          merchantName: "Tokyo International Academy",
        },
        enabled: true,
      },
      {
        id: "acc_t_unionpay",
        schoolId: "sch_tokyo_int",
        method: "unionpay",
        label: "银联商户",
        details: { merchantId: "888001234567" },
        enabled: true,
      },
    ],
    description: "面向海外留学生的日本语学校 · 1995 年创立",
    createdAt: daysAgo(800),
  },
  {
    id: "sch_osaka_jp",
    code: "osaka-jp",
    nameZh: "大阪日本语アカデミー",
    nameJa: "大阪日本語アカデミー",
    address: "大阪市北区梅田3-1-1",
    financeEmail: "kaikei@osaka-jp.ac.jp",
    financePhone: "+81-6-6800-9999",
    publicBaseUrl: "",
    branches: [
      {
        id: "br_osaka_main",
        name: "梅田本校",
        address: "大阪市北区梅田3-1-1",
      },
    ],
    receivingAccounts: [
      {
        id: "acc_o_bank",
        schoolId: "sch_osaka_jp",
        method: "jp_bank_transfer",
        label: "みずほ銀行 学校账户",
        details: {
          bankName: "みずほ銀行",
          branchName: "梅田支店",
          accountType: "普通",
          accountNumber: "7654321",
          accountName: "大阪日本語アカデミー",
        },
        enabled: true,
      },
      {
        id: "acc_o_alipay",
        schoolId: "sch_osaka_jp",
        method: "alipay",
        label: "学校支付宝商户",
        details: { merchantId: "20880009876543" },
        enabled: true,
      },
      {
        id: "acc_o_card",
        schoolId: "sch_osaka_jp",
        method: "credit_card",
        label: "GMO PG 商户",
        details: { provider: "GMO PG", merchantName: "Osaka JP Academy" },
        enabled: true,
      },
    ],
    description: "关西地区中规模日语学校",
    createdAt: daysAgo(500),
  },
];

export const mockPaymentMethods: PaymentMethodOption[] = [
  {
    code: "alipay",
    nameZh: "支付宝",
    nameJa: "Alipay",
    description: "人民币结算 · 即时到账",
    enabled: true,
    badge: "推荐",
  },
  {
    code: "wechat_pay",
    nameZh: "微信支付",
    nameJa: "WeChat Pay",
    description: "人民币结算 · 即时到账",
    enabled: true,
    badge: "推荐",
  },
  {
    code: "credit_card",
    nameZh: "信用卡",
    nameJa: "クレジットカード",
    description: "Visa / Mastercard / JCB",
    enabled: true,
  },
  {
    code: "unionpay",
    nameZh: "银联",
    nameJa: "UnionPay",
    description: "中国银联卡（借记 / 信用）",
    enabled: true,
  },
  {
    code: "jp_bank_transfer",
    nameZh: "日本银行转账",
    nameJa: "銀行振込",
    description: "向学校账户进行国内转账",
    enabled: true,
    badge: "便利",
  },
];

export const SUGGESTED_AMOUNTS = [30000, 60000, 165000, 720000];

// Sample payments for admin demo
const mkPay = (
  i: number,
  schoolId: string,
  branchId: string,
  receivingAccountId: string,
  data: Partial<Payment> & {
    amount: number;
    payerName: string;
    method: Payment["method"];
    category: Payment["category"];
    status: Payment["status"];
    daysAgo: number;
    studentNumber?: string;
  },
): Payment => {
  const created = daysAgo(data.daysAgo);
  const completed =
    data.status === "succeeded" ? daysAgo(data.daysAgo) : undefined;
  return {
    id: `pay_seed_${i}`,
    paymentNumber: `PAY-2026-${String(1000 + i).slice(-4)}`,
    schoolId,
    branchId,
    receivingAccountId,
    amount: data.amount,
    currency: "JPY",
    category: data.category,
    payerName: data.payerName,
    studentNumber: data.studentNumber,
    contact: data.contact,
    note: data.note,
    method: data.method,
    status: data.status,
    providerName: "mock",
    providerSessionId: `sess_seed_${i}`,
    providerTransactionId:
      data.status === "succeeded" ? `txn_seed_${i}` : undefined,
    createdAt: created,
    completedAt: completed,
  };
};

export const mockPayments: Payment[] = [
  // Tokyo
  mkPay(1, "sch_tokyo_int", "br_tokyo_main", "acc_t_alipay", {
    amount: 720000,
    payerName: "李 思琪",
    studentNumber: "K2025-0421",
    method: "alipay",
    category: "tuition",
    status: "succeeded",
    daysAgo: 1,
  }),
  mkPay(2, "sch_tokyo_int", "br_tokyo_main", "acc_t_wechat", {
    amount: 165000,
    payerName: "陈 浩然",
    studentNumber: "K2025-0508",
    method: "wechat_pay",
    category: "dormitory",
    status: "succeeded",
    daysAgo: 2,
  }),
  mkPay(3, "sch_tokyo_int", "br_tokyo_yokohama", "acc_t_card", {
    amount: 28500,
    payerName: "Nguyen Van An",
    studentNumber: "K2025-0612",
    method: "credit_card",
    category: "textbook",
    status: "succeeded",
    daysAgo: 3,
  }),
  mkPay(4, "sch_tokyo_int", "br_tokyo_main", "acc_t_unionpay", {
    amount: 30000,
    payerName: "Bishal Karki",
    method: "unionpay",
    category: "application",
    status: "succeeded",
    daysAgo: 4,
  }),
  mkPay(5, "sch_tokyo_int", "br_tokyo_main", "acc_t_bank", {
    amount: 720000,
    payerName: "王 雨桐",
    studentNumber: "K2025-0701",
    method: "jp_bank_transfer",
    category: "tuition",
    status: "awaiting_school_confirmation",
    daysAgo: 0,
    note: "已转账，等待财务确认",
  }),
  mkPay(6, "sch_tokyo_int", "br_tokyo_main", "acc_t_alipay", {
    amount: 55000,
    payerName: "Phan Thi Mai",
    studentNumber: "K2025-0420",
    method: "alipay",
    category: "dormitory",
    status: "succeeded",
    daysAgo: 8,
  }),
  mkPay(7, "sch_tokyo_int", "br_tokyo_main", "acc_t_alipay", {
    amount: 12000,
    payerName: "测试用户",
    method: "alipay",
    category: "other",
    status: "failed",
    daysAgo: 10,
  }),
  // Osaka
  mkPay(8, "sch_osaka_jp", "br_osaka_main", "acc_o_alipay", {
    amount: 580000,
    payerName: "高 明",
    studentNumber: "OS-2025-0091",
    method: "alipay",
    category: "tuition",
    status: "succeeded",
    daysAgo: 0,
  }),
  mkPay(9, "sch_osaka_jp", "br_osaka_main", "acc_o_card", {
    amount: 30000,
    payerName: "Le Hong Tham",
    method: "credit_card",
    category: "application",
    status: "succeeded",
    daysAgo: 5,
  }),
  mkPay(10, "sch_osaka_jp", "br_osaka_main", "acc_o_bank", {
    amount: 165000,
    payerName: "Kumar Rajesh",
    studentNumber: "OS-2025-0033",
    method: "jp_bank_transfer",
    category: "dormitory",
    status: "awaiting_school_confirmation",
    daysAgo: 1,
  }),
];

const seedReceipt = (p: Payment, idx: number): Receipt => ({
  id: `rcpt_seed_${idx}`,
  receiptNumber: `RCPT-2026-${String(1000 + idx).slice(-4)}`,
  paymentId: p.id,
  schoolId: p.schoolId,
  branchId: p.branchId,
  amount: p.amount,
  currency: "JPY",
  category: p.category,
  payerName: p.payerName,
  studentNumber: p.studentNumber,
  note: p.note,
  method: p.method,
  paidAt: p.completedAt ?? p.createdAt,
});

export const mockReceipts: Receipt[] = mockPayments
  .filter((p) => p.status === "succeeded")
  .map((p, i) => seedReceipt(p, i + 1));
