"use client";

import { useParams } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";

export default function AdminSchoolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams<{ schoolCode: string }>();
  return <AdminShell schoolCode={params.schoolCode}>{children}</AdminShell>;
}
