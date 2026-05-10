export const formatJPY = (n: number) =>
  "¥" + Math.round(n).toLocaleString("ja-JP");

export const formatCNY = (n: number) =>
  "￥" + n.toLocaleString("zh-CN", { maximumFractionDigits: 0 });

export const formatDate = (iso: string) => {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${day} ${hh}:${mm}`;
};

export const daysUntil = (iso: string) => {
  const target = new Date(iso).getTime();
  const now = Date.now();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
};

export const isOverdue = (iso: string) => daysUntil(iso) < 0;

export const formatRelativeJP = (iso: string) => {
  const days = daysUntil(iso);
  if (days < 0) return `已逾期 ${Math.abs(days)} 天`;
  if (days === 0) return "今日到期";
  if (days === 1) return "明天到期";
  if (days <= 7) return `${days} 天后到期`;
  return formatDate(iso) + " 到期";
};
