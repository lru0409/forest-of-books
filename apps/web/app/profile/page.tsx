'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { Container } from '@/components/layout';
import { useAuthStore } from '@/store/authStore';
import { ProfileContentSkeleton } from './[userId]/page';

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (user) {
      router.replace(`/profile/${user.id}`);
    }
  }, [user, router]);

  return (
    <Container>
      <ProfileContentSkeleton />
    </Container>
  );
}
