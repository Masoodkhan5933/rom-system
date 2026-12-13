'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { MenuBrowser } from '@/features/menu/MenuBrowser';

export default function CustomerDashboard() {
  return (
    <DashboardLayout role="customer">
      <PageHeader
        title="Menu"
        description="Search dishes, or filter to one restaurant"
      />
      <MenuBrowser />
    </DashboardLayout>
  );
}
