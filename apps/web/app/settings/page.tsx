'use client';

import { PageHeader } from '@/components/common';
import { NarrowPageLayout } from '@/components/layout';
import { useAuthStore } from '@/store/authStore';
import { AccountActionsSection } from './_components/AccountActionsSection';
import { AccountInfoSection } from './_components/AccountInfoSection';

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);

  if (!user) return null;

  return (
    <NarrowPageLayout>
      <PageHeader title="설정" description="계정 정보를 확인하고 관리해요." />

      <AccountInfoSection user={user} />
      <AccountActionsSection showPasswordChange={user.hasPassword} />
    </NarrowPageLayout>
  );
}
