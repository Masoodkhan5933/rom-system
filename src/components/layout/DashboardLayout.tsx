import { DashboardSidebar } from '@/components/layout/DashboardSidebar';
import type { UserRole } from '@/types';

export function DashboardLayout({
  children,
  role,
}: {
  children: React.ReactNode;
  role: UserRole;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-violet-50/30 dark:to-violet-950/10">
      <DashboardSidebar role={role} />
      <main className="lg:pl-64">
        <div className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
