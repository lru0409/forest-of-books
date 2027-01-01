'use client';

import { PageHeader } from '@/components/common';
import { NarrowPageLayout } from '@/components/layout';
import { useAuthStore } from '@/store/authStore';
import { AccountActionsSection } from './_components/AccountActionsSection';
import { AccountInfoSection } from './_components/AccountInfoSection';
import { SettingsMenu, SettingsMenuItem } from './_components/SettingsMenu';

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);

  if (!user) return null;

  return (
    <NarrowPageLayout>
      <PageHeader title="설정" description="계정 정보를 확인하고 관리해요." />

      <AccountInfoSection user={user} />
      <AccountActionsSection showPasswordChange={user.hasPassword} />
      <ServiceInfoSection />
    </NarrowPageLayout>
  );
}

function ServiceInfoSection() {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-lg font-semibold">서비스 정보</h2>
      <SettingsMenu>
        <SettingsMenuItem title="개인정보 처리방침" href="/privacy" />
      </SettingsMenu>
    </section>
  );
}
