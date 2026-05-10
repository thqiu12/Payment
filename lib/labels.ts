import type {
  PaymentCategory,
  PaymentMethodCode,
  PaymentStatus,
} from "./types";

export const paymentCategoryLabel: Record<PaymentCategory, string> = {
  tuition: "学费",
  application: "报名费",
  dormitory: "宿舍费",
  textbook: "教材费",
  other: "其他",
};

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  processing: "处理中",
  succeeded: "支付成功",
  failed: "支付失败",
  awaiting_school_confirmation: "等待学校确认",
};

export const paymentMethodLabel: Record<PaymentMethodCode, string> = {
  alipay: "支付宝",
  wechat_pay: "微信支付",
  credit_card: "信用卡",
  unionpay: "银联",
  jp_bank_transfer: "日本银行转账",
};
