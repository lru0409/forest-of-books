import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildPostShareTitle, copyPostLink, sharePost } from './share-post';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const POST_URL = `${window.location.origin}/posts/entry-1`;
const writeText = vi.fn();
const share = vi.fn();

function setNavigator({ hasShare }: { hasShare: boolean }) {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  Object.defineProperty(navigator, 'share', {
    value: hasShare ? share : undefined,
    configurable: true,
  });
}

function setTouchDevice(isTouch: boolean) {
  window.matchMedia = vi.fn().mockReturnValue({ matches: isTouch }) as typeof window.matchMedia;
}

describe('buildPostShareTitle', () => {
  it('책 제목이 있으면 제목을 넣는다', () => {
    expect(buildPostShareTitle('숲지기', '토지')).toBe('숲지기님의 「토지」 노트');
  });

  it('책 제목이 없으면 닉네임만 넣는다', () => {
    expect(buildPostShareTitle('숲지기')).toBe('숲지기님의 노트');
  });
});

describe('sharePost', () => {
  beforeEach(() => {
    writeText.mockResolvedValue(undefined);
    share.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('터치 기기에서는 공유 시트를 연다', async () => {
    setNavigator({ hasShare: true });
    setTouchDevice(true);

    await sharePost({ entryId: 'entry-1', title: '숲지기님의 노트', text: '한줄평' });

    expect(share).toHaveBeenCalledWith({
      title: '숲지기님의 노트',
      url: POST_URL,
      text: '한줄평',
    });
    expect(writeText).not.toHaveBeenCalled();
  });

  it('한줄평이 없으면 text 없이 공유한다', async () => {
    setNavigator({ hasShare: true });
    setTouchDevice(true);

    await sharePost({ entryId: 'entry-1', title: '숲지기님의 노트', text: null });

    expect(share).toHaveBeenCalledWith({ title: '숲지기님의 노트', url: POST_URL });
  });

  it('데스크톱에서는 공유 시트를 지원해도 링크를 복사한다', async () => {
    setNavigator({ hasShare: true });
    setTouchDevice(false);

    await sharePost({ entryId: 'entry-1', title: '숲지기님의 노트' });

    expect(share).not.toHaveBeenCalled();
    expect(writeText).toHaveBeenCalledWith(POST_URL);
    expect(toast.success).toHaveBeenCalledWith('링크를 복사했어요');
  });

  it('공유 시트를 지원하지 않으면 링크를 복사한다', async () => {
    setNavigator({ hasShare: false });
    setTouchDevice(true);

    await sharePost({ entryId: 'entry-1', title: '숲지기님의 노트' });

    expect(writeText).toHaveBeenCalledWith(POST_URL);
  });

  it('공유 시트를 닫으면 아무것도 하지 않는다', async () => {
    setNavigator({ hasShare: true });
    setTouchDevice(true);
    share.mockRejectedValue(new DOMException('취소', 'AbortError'));

    await sharePost({ entryId: 'entry-1', title: '숲지기님의 노트' });

    expect(writeText).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('공유 시트를 열지 못하면 링크 복사로 대신한다', async () => {
    setNavigator({ hasShare: true });
    setTouchDevice(true);
    share.mockRejectedValue(new DOMException('거부', 'NotAllowedError'));

    await sharePost({ entryId: 'entry-1', title: '숲지기님의 노트' });

    expect(writeText).toHaveBeenCalledWith(POST_URL);
    expect(toast.success).toHaveBeenCalledWith('링크를 복사했어요');
  });
});

describe('copyPostLink', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('복사에 실패하면 에러 토스트를 보여준다', async () => {
    setNavigator({ hasShare: false });
    writeText.mockRejectedValue(new Error('denied'));

    await copyPostLink('entry-1');

    expect(toast.error).toHaveBeenCalledWith('링크를 복사하지 못했어요');
    expect(toast.success).not.toHaveBeenCalled();
  });
});
