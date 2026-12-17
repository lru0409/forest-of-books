import { toast } from 'sonner';

interface SharePostParams {
  entryId: string;
  title: string;
  text?: string | null;
}

function getPostUrl(entryId: string) {
  return `${window.location.origin}/posts/${entryId}`;
}

export function buildPostShareTitle(nickname: string, bookTitle?: string) {
  return bookTitle ? `${nickname}님의 「${bookTitle}」 노트` : `${nickname}님의 노트`;
}

// 데스크톱도 navigator.share를 지원하지만 OS 공유 창보다 링크 복사가 익숙해서 터치 기기에서만 쓴다
function canUseShareSheet(data: ShareData) {
  return (
    typeof navigator.share === 'function' &&
    window.matchMedia('(pointer: coarse)').matches &&
    (navigator.canShare?.(data) ?? true)
  );
}

// 터치 기기에서는 기기 공유 시트를 열고, 그 밖에서는 링크를 복사한다
export async function sharePost({ entryId, title, text }: SharePostParams) {
  const url = getPostUrl(entryId);
  const data: ShareData = { title, url, ...(text && { text }) };

  if (canUseShareSheet(data)) {
    try {
      await navigator.share(data);
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      // 공유 시트를 열지 못하면 링크 복사로 대신한다
    }
  }

  await copyPostLink(entryId);
}

export async function copyPostLink(entryId: string) {
  try {
    await navigator.clipboard.writeText(getPostUrl(entryId));
    toast.success('링크를 복사했어요');
  } catch {
    toast.error('링크를 복사하지 못했어요');
  }
}
