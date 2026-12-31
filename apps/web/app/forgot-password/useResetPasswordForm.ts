import { useMemo, useState } from 'react';

import type { InputState } from '@/components/ui/input';
import {
  EMAIL_CODE_RESEND_COOLDOWN_MS,
  isValidEmail,
  isValidPassword,
  TOO_MANY_REQUESTS_MESSAGE,
  useResendCooldown,
} from '@/lib';
import authService from '@/services/auth';

type CodeSendStatus =
  | 'idle'
  | 'sending'
  | 'sent'
  | 'invalidEmail'
  | 'notRegistered'
  | 'cooldown'
  | 'tooManyRequests'
  | 'failed';

type SubmitStatus =
  | 'idle'
  | 'submitting'
  | 'codeMismatched'
  | 'codeExpired'
  | 'tooManyRequests'
  | 'failed';

function useResetPasswordForm(onSuccess: () => void) {
  const [email, setEmail] = useState('');
  const [verificationId, setVerificationId] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState({
    email: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [codeSendStatus, setCodeSendStatus] = useState<CodeSendStatus>('idle');
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>('idle');
  const [codeAttempt, setCodeAttempt] = useState({ attemptCount: 0, maxAttempts: 0 });
  const {
    remainingSeconds: resendRemainingSeconds,
    start: startResendCooldown,
    reset: resetResendCooldown,
  } = useResendCooldown(EMAIL_CODE_RESEND_COOLDOWN_MS);

  const isCodeAttemptExceeded =
    submitStatus === 'codeMismatched' && codeAttempt.attemptCount >= codeAttempt.maxAttempts;

  const isEmailValid = isValidEmail(email);
  const emailFeedback: { state: InputState; message?: string } = useMemo(() => {
    if (!email) return { state: 'error', message: '이메일을 입력해 주세요.' };
    if (!isEmailValid) return { state: 'error', message: '올바른 이메일 형식을 입력해 주세요.' };

    switch (codeSendStatus) {
      case 'invalidEmail':
        return { state: 'error', message: '올바른 이메일을 입력해 주세요.' };
      case 'notRegistered':
        return {
          state: 'error',
          message:
            '가입되지 않은 이메일이에요. 소셜 계정으로 가입했다면 소셜 로그인을 이용해 주세요.',
        };
      case 'cooldown':
        return {
          state: 'error',
          message: '인증 코드를 방금 보냈어요. 잠시 후 다시 요청해주세요.',
        };
      case 'tooManyRequests':
        return { state: 'error', message: TOO_MANY_REQUESTS_MESSAGE };
      case 'failed':
        return {
          state: 'error',
          message: '인증 코드를 보내지 못했어요. 잠시 후 다시 시도해주세요.',
        };
      case 'idle':
      case 'sending':
      case 'sent':
        return { state: 'default' };
    }
  }, [email, isEmailValid, codeSendStatus]);

  const codeFeedback: { state: InputState; message?: string } = useMemo(() => {
    if (codeSendStatus !== 'sent') return { state: 'default' };

    if (submitStatus === 'codeExpired')
      return { state: 'error', message: '인증 코드가 만료됐어요. 다시 요청해주세요.' };
    if (submitStatus === 'codeMismatched') {
      const attemptCountInfo = `(${codeAttempt.attemptCount}/${codeAttempt.maxAttempts})`;
      return {
        state: 'error',
        message: isCodeAttemptExceeded
          ? `인증 코드 입력 횟수를 초과했어요. 다시 요청해주세요. ${attemptCountInfo}`
          : `인증 코드가 일치하지 않아요. ${attemptCountInfo}`,
      };
    }
    return {
      state: 'info',
      message:
        resendRemainingSeconds > 0
          ? `인증 코드를 보냈어요. ${resendRemainingSeconds}초 후에 다시 받을 수 있어요.`
          : '인증 코드를 보냈어요. 메일이 오지 않았다면 재요청해 주세요.',
    };
  }, [codeSendStatus, submitStatus, codeAttempt, isCodeAttemptExceeded, resendRemainingSeconds]);

  const newPasswordFeedback: { state: InputState; message?: string } = useMemo(() => {
    if (!newPassword) return { state: 'error', message: '새 비밀번호를 입력해 주세요.' };
    if (!isValidPassword(newPassword))
      return { state: 'error', message: '8~16자의 영문 대소문자, 숫자, 특수문자를 조합해 주세요.' };
    return { state: 'default' };
  }, [newPassword]);

  const confirmPasswordFeedback: { state: InputState; message?: string } = useMemo(() => {
    if (!confirmPassword)
      return { state: 'error', message: '새 비밀번호를 한 번 더 입력해 주세요.' };
    if (newPassword !== confirmPassword)
      return { state: 'error', message: '비밀번호가 일치하지 않습니다.' };
    return { state: 'default' };
  }, [confirmPassword, newPassword]);

  const canSendCode =
    isEmailValid &&
    codeSendStatus !== 'sending' &&
    submitStatus !== 'submitting' &&
    resendRemainingSeconds === 0;

  const canSubmit =
    codeSendStatus === 'sent' &&
    submitStatus !== 'submitting' &&
    submitStatus !== 'codeExpired' &&
    !isCodeAttemptExceeded &&
    code !== '' &&
    newPasswordFeedback.state === 'default' &&
    confirmPasswordFeedback.state === 'default';

  // 이메일이 바뀌면 이전 이메일로 받은 코드는 쓸 수 없으므로 처음 상태로 되돌린다
  const handleEmailChange = (value: string) => {
    setEmail(value);
    setCode('');
    setCodeSendStatus('idle');
    setSubmitStatus('idle');
    resetResendCooldown();
  };

  const handleSendCode = async () => {
    setCode('');
    setCodeSendStatus('sending');
    setSubmitStatus('idle');

    const result = await authService.sendPasswordResetCode(email);

    if (result.isSuccess) {
      setVerificationId(result.data.verificationId);
      setCodeSendStatus('sent');
      startResendCooldown();
    } else if (result.statusCode === 429) {
      setCodeSendStatus(
        result.errorCode === 'EMAIL_SEND_COOLDOWN' ? 'cooldown' : 'tooManyRequests',
      );
    } else if (result.statusCode === 400) {
      setCodeSendStatus('invalidEmail');
    } else if (result.statusCode === 404) {
      setCodeSendStatus('notRegistered');
    } else {
      setCodeSendStatus('failed');
    }
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setSubmitStatus('submitting');

    const result = await authService.resetPassword({ email, verificationId, code, newPassword });

    if (result.isSuccess) {
      setSubmitStatus('idle');
      onSuccess();
    } else if (result.statusCode === 410) {
      setSubmitStatus('codeExpired');
    } else if (
      result.statusCode === 400 &&
      result.errorCode === 'EMAIL_VERIFICATION_CODE_NOT_FOUND'
    ) {
      setSubmitStatus('codeExpired');
    } else if (
      result.statusCode === 400 &&
      result.errorCode === 'EMAIL_VERIFICATION_CODE_MISMATCH' &&
      result.data
    ) {
      setSubmitStatus('codeMismatched');
      setCodeAttempt(result.data);
    } else if (result.statusCode === 429) {
      setSubmitStatus('tooManyRequests');
    } else {
      setSubmitStatus('failed');
    }
  };

  return {
    email: {
      value: email,
      onChange: handleEmailChange,
      onBlur: () => setTouched((prev) => ({ ...prev, email: true })),
      state: touched.email ? emailFeedback.state : 'default',
      message: touched.email ? emailFeedback.message : undefined,
    },
    code: {
      value: code,
      onChange: setCode,
      state: codeFeedback.state,
      message: codeFeedback.message,
    },
    newPassword: {
      value: newPassword,
      onChange: setNewPassword,
      onBlur: () => setTouched((prev) => ({ ...prev, newPassword: true })),
      state: touched.newPassword ? newPasswordFeedback.state : 'default',
      message: touched.newPassword ? newPasswordFeedback.message : undefined,
    },
    confirmPassword: {
      value: confirmPassword,
      onChange: setConfirmPassword,
      onBlur: () => setTouched((prev) => ({ ...prev, confirmPassword: true })),
      state: touched.confirmPassword ? confirmPasswordFeedback.state : 'default',
      message: touched.confirmPassword ? confirmPasswordFeedback.message : undefined,
    },
    codeSendStatus,
    submitStatus,
    canSendCode,
    canSubmit,
    handleSendCode,
    handleSubmit,
  };
}

export default useResetPasswordForm;
