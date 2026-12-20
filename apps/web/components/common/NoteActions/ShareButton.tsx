import { Share } from 'lucide-react';
import { toast } from 'sonner';

import { cn } from '@/lib';

interface ShareButtonProps {
  entryId: string;
  nickname: string;
  bookTitle?: string;
  text?: string | null;
  className?: string;
}

export function ShareButton({ entryId, nickname, bookTitle, text, className }: ShareButtonProps) {
  const handleClick = async () => {
    const title = bookTitle ? `${nickname}님의 「${bookTitle}」 노트` : `${nickname}님의 노트`;
    const url = `${window.location.origin}/posts/${entryId}`;
    const data: ShareData = { title, url, ...(text && { text }) };

    // 데스크톱도 navigator.share를 지원하지만 OS 공유 창보다 링크 복사가 익숙해서 터치 기기에서만 쓴다
    const canUseShareSheet =
      typeof navigator.share === 'function' &&
      window.matchMedia('(pointer: coarse)').matches &&
      (navigator.canShare?.(data) ?? true);

    if (canUseShareSheet) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        // 공유 시트를 열지 못하면 링크 복사로 대신한다
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success('링크를 복사했어요');
    } catch {
      toast.error('링크를 복사하지 못했어요');
    }
  };

  return (
    <button
      type="button"
      aria-label="노트 공유"
      title="노트 공유"
      onClick={handleClick}
      className={cn(
        'text-primary/70 hover:text-primary focus-visible:ring-ring/50 -mx-1.5 flex cursor-pointer items-center rounded-md px-1.5 py-1 transition-colors outline-none focus-visible:ring-3',
        className,
      )}
    >
      <Share className="size-[18px]" aria-hidden="true" />
    </button>
  );
}
