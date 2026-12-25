'use client';

import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui';
import { GenreSelector, PageHeader, ProfileFieldsSection } from '@/components/common';
import { NarrowPageLayout } from '@/components/layout';
import { type Me } from '@/lib';
import { useAuthStore } from '@/store/authStore';
import useEditProfileForm from './useEditProfileForm';

export default function EditProfilePage() {
  const currentUser = useAuthStore((state) => state.user);

  if (!currentUser) return null;
  return <EditProfileForm user={currentUser} />;
}

function EditProfileForm({ user }: { user: Me }) {
  const router = useRouter();

  const {
    profileFields,
    preferredGenres,
    toggleGenre,
    submitErrorMessage,
    isSubmitting,
    isDirty,
    handleSubmit,
  } = useEditProfileForm(user, () => router.replace(`/profile/${user.id}`));

  return (
    <NarrowPageLayout backFallbackHref="/profile" showBottomNav={false}>
      <PageHeader title="프로필 수정" description="다른 유저에게 보여질 프로필을 수정해요." />

      <ProfileFieldsSection fields={profileFields} />

      <div role="group" aria-labelledby="preferredGenresLabel">
        <h2 id="preferredGenresLabel" className="mb-1 block font-serif text-lg font-bold">
          선호 장르
        </h2>
        <p className="text-secondary mb-4 text-sm">좋아하는 장르를 선택해 주세요.</p>

        <div className="mb-10">
          <GenreSelector selected={preferredGenres} onToggle={toggleGenre} />
        </div>
      </div>

      {submitErrorMessage && <p className="text-destructive mb-4 text-sm">{submitErrorMessage}</p>}

      <Button
        className="w-full text-xl"
        disabled={
          !isDirty ||
          isSubmitting ||
          profileFields.profileImage.isUploading ||
          profileFields.nickname.checkStatus !== 'available' ||
          profileFields.bio.feedback.state === 'error'
        }
        isLoading={isSubmitting}
        onClick={handleSubmit}
      >
        저장
      </Button>
    </NarrowPageLayout>
  );
}
