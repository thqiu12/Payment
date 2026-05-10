import type { PaymentCategory } from "@/lib/types";
import {
  Book,
  GraduationCap,
  Home,
  ScrollText,
  Sparkles,
} from "lucide-react";

const map: Record<
  PaymentCategory,
  { Icon: typeof Book; bg: string; fg: string }
> = {
  tuition: {
    Icon: GraduationCap,
    bg: "bg-brand-50",
    fg: "text-brand-600",
  },
  dormitory: {
    Icon: Home,
    bg: "bg-emerald-50",
    fg: "text-emerald-600",
  },
  textbook: {
    Icon: Book,
    bg: "bg-amber-50",
    fg: "text-amber-600",
  },
  application: {
    Icon: ScrollText,
    bg: "bg-violet-50",
    fg: "text-violet-600",
  },
  other: {
    Icon: Sparkles,
    bg: "bg-slate-100",
    fg: "text-slate-600",
  },
};

export function CategoryIcon({
  category,
  size = 40,
}: {
  category: PaymentCategory;
  size?: number;
}) {
  const { Icon, bg, fg } = map[category];
  return (
    <div
      className={`grid place-items-center rounded-xl ${bg} ${fg}`}
      style={{ width: size, height: size }}
    >
      <Icon size={size * 0.5} strokeWidth={2} />
    </div>
  );
}
