export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto min-h-screen max-w-[440px] bg-[var(--bg)] shadow-[0_0_60px_rgba(15,23,42,0.06)] sm:my-4 sm:rounded-3xl sm:overflow-hidden">
      {children}
    </div>
  );
}
