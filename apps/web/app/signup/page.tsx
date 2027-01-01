'use client';

import { Suspense } from 'react';
import Link from 'next/link';

import { Step, TOTAL_STEPS } from './constants';
import { BackButton } from '@/components/common';
import { Container } from '@/components/layout';
import { LoadingScreen } from '@/components/screens/LoadingScreen';
import { EmailPasswordStep, GenresStep, ProfileStep, ProgressBar } from './_components';
import useStepGuard from './_hooks/useStepGuard';
import useRegistration from './_hooks/useRegistration';

export default function SignUpPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <SignUpContent />
    </Suspense>
  );
}

function SignUpContent() {
  const { step, canProceedToProfileStep, canProceedToGenresStep } = useStepGuard();
  const { handleSubmit, isSubmitting, handleProgressComplete } = useRegistration();

  if (step === Step.PROFILE && !canProceedToProfileStep) return null;
  if (step === Step.GENRES && !canProceedToGenresStep) return null;

  return (
    <Container className="flex items-start justify-center" showBottomNav={false}>
      <div className="relative mt-16 flex min-h-[calc(100%-4rem)] w-full max-w-125 flex-col">
        <div className="absolute -top-16 right-0 left-0 flex flex-col gap-6">
          <ProgressBar
            step={step}
            total={TOTAL_STEPS}
            isSubmitting={isSubmitting}
            onComplete={handleProgressComplete}
          />
          <div className="flex items-center justify-between">
            <BackButton fallbackHref="/signin" />
            <p className="text-secondary font-serif text-sm font-bold tabular-nums">
              <span className="sr-only">{`${TOTAL_STEPS}단계 중 ${step}단계`}</span>
              <span aria-hidden="true">
                {step} / {TOTAL_STEPS}
              </span>
            </p>
          </div>
        </div>
        {step === Step.EMAIL_PASSWORD && <EmailPasswordStep />}
        {step === Step.PROFILE && <ProfileStep />}
        {step === Step.GENRES && (
          <GenresStep onComplete={handleSubmit} isSubmitting={isSubmitting} />
        )}
        <p className="text-secondary mt-4 text-center text-sm break-keep">
          만 14세 이상만 가입할 수 있어요.{' '}
          <Link
            href="/privacy"
            target="_blank"
            className="font-semibold underline underline-offset-4"
          >
            개인정보 처리방침
          </Link>
        </p>
      </div>
    </Container>
  );
}
