'use client';

import { useRouter } from 'next/navigation';

import { PageHeader } from '@/components/common';
import { Modal, NarrowPageLayout } from '@/components/layout';
import { Button, Input } from '@/components/ui';
import { useDialog } from '@/context/dialog';
import { TOO_MANY_REQUESTS_MESSAGE } from '@/lib';
import useResetPasswordForm from './useResetPasswordForm';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { openDialog, closeDialog } = useDialog();

  const handleSuccess = () => {
    openDialog(
      <Modal
        title={'비밀번호가 재설정됐어요.\n새 비밀번호로 로그인해 주세요.'}
        buttons={[
          <Button
            key="signin"
            onClick={() => {
              closeDialog();
              router.replace('/signin');
            }}
          >
            로그인하러 가기
          </Button>,
        ]}
        showCloseButton={false}
        preventClose
      />,
    );
  };

  const {
    email,
    code,
    newPassword,
    confirmPassword,
    codeSendStatus,
    submitStatus,
    canSendCode,
    canSubmit,
    handleSendCode,
    handleSubmit,
  } = useResetPasswordForm(handleSuccess);

  return (
    <NarrowPageLayout backFallbackHref="/signin" showBottomNav={false}>
      <PageHeader
        title="비밀번호 재설정"
        description="가입한 이메일로 인증 코드를 받아 재설정해요."
      />

      <form
        className="flex flex-1 flex-col justify-between md:justify-start"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <div>
          <label htmlFor="email" className="mb-2 block font-serif text-lg font-bold">
            이메일
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="가입한 이메일을 입력하세요."
            maxLength={254}
            value={email.value}
            onChange={(e) => email.onChange(e.target.value)}
            onBlur={email.onBlur}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
              email.onBlur();
              if (!canSendCode) return;
              e.preventDefault();
              handleSendCode();
            }}
            readOnly={codeSendStatus === 'sending' || submitStatus === 'submitting'}
            state={email.state}
            message={email.message}
            suffix={
              <Button
                type="button"
                size="xs"
                onClick={handleSendCode}
                disabled={!canSendCode}
                isLoading={codeSendStatus === 'sending'}
                className="-mr-1.5 w-16.5"
              >
                {codeSendStatus === 'sent' ? '재요청' : '인증 요청'}
              </Button>
            }
            className="mb-2"
          />
          <Input
            id="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="인증 코드"
            placeholder="인증 코드를 입력하세요."
            maxLength={6}
            value={code.value}
            onChange={(e) => code.onChange(e.target.value)}
            disabled={codeSendStatus !== 'sent'}
            readOnly={submitStatus === 'submitting'}
            state={code.state}
            message={code.message}
            className="mb-6"
          />

          <label htmlFor="newPassword" className="mb-1 block font-serif text-lg font-bold">
            새 비밀번호
          </label>
          <p className="text-secondary mb-2 text-sm">
            * 8~16자의 영문 대소문자, 숫자, 특수문자 조합
          </p>
          <Input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            placeholder="새 비밀번호를 입력하세요."
            value={newPassword.value}
            onChange={(e) => newPassword.onChange(e.target.value)}
            onBlur={newPassword.onBlur}
            state={newPassword.state}
            message={newPassword.message}
            className="mb-2"
          />
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="새 비밀번호를 한 번 더 입력하세요."
            aria-label="새 비밀번호 확인"
            value={confirmPassword.value}
            onChange={(e) => confirmPassword.onChange(e.target.value)}
            onBlur={confirmPassword.onBlur}
            state={confirmPassword.state}
            message={confirmPassword.message}
            className="mb-2"
          />
        </div>

        <div className="mt-8">
          {(submitStatus === 'tooManyRequests' || submitStatus === 'failed') && (
            <p className="text-destructive mb-4 text-sm">
              {submitStatus === 'tooManyRequests'
                ? TOO_MANY_REQUESTS_MESSAGE
                : '비밀번호 재설정에 실패했어요. 잠시 후 다시 시도해주세요.'}
            </p>
          )}
          <Button
            type="submit"
            className="w-full text-xl"
            disabled={!canSubmit}
            isLoading={submitStatus === 'submitting'}
          >
            재설정하기
          </Button>
        </div>
      </form>
    </NarrowPageLayout>
  );
}
