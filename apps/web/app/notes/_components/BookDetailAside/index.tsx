'use client';

import { useEffect, useRef, useState } from 'react';

import {
  cn,
  dateToYmd,
  useIsScrolled,
  useLocalStorage,
  useMediaQuery,
  type LibraryEntryDetailItem,
  type LibraryEntryListItem,
  type LibraryEntryNotePatch,
  type ReadingStatus,
  type RequestStatus,
} from '@/lib';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';
import { useAuthStore } from '@/store/authStore';
import LibraryService from '@/services/library';

import { BookSummary } from './BookSummary';
import { PanelToolBar } from './PanelToolBar';
import { ReadingDates, ReadingDatesSkeleton } from './ReadingDates';
import { RecordView } from './RecordView';

const PANEL_DEFAULT_WIDTH = 672;
const PANEL_MIN_WIDTH = 400;
const PANEL_MAX_WIDTH_RATIO = 0.7;

export const PANEL_TRANSITION_MS = 300;

interface BookDetailAsideProps {
  item: LibraryEntryListItem;
  updateItem: (patch: LibraryEntryNotePatch) => Promise<boolean>;
  deleteItem: () => Promise<boolean>;
  isClosing: boolean;
  isEntering: boolean;
}

export const BookDetailAside = ({
  item,
  updateItem,
  deleteItem,
  isClosing,
  isEntering,
}: BookDetailAsideProps) => {
  const isMobile = !useMediaQuery('md');
  const [isFullscreen, setIsFullscreen] = useLocalStorage('notes-book-detail-fullscreen', false);
  const isFullscreenView = isMobile || isFullscreen;

  const [panelWidth, setPanelWidth] = useState(PANEL_DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    if (!isResizing) return;

    const maxWidth = window.innerWidth * PANEL_MAX_WIDTH_RATIO;

    const handleMouseMove = (e: MouseEvent) => {
      const nextWidth = window.innerWidth - e.clientX;
      setPanelWidth(Math.min(Math.max(nextWidth, PANEL_MIN_WIDTH), maxWidth));
    };
    const handleMouseUp = () => setIsResizing(false);

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  return (
    <div
      className={cn(
        'z-50 transition-all ease-in-out',
        isFullscreenView
          ? 'fixed inset-0'
          : 'fixed inset-0 md:sticky md:inset-auto md:top-0 md:h-screen md:w-(--panel-width) md:translate-x-0 md:self-start',
        !isFullscreenView && !isResizing && 'md:transition-[width]',
        !isFullscreenView && isResizing && 'transition-none',
        (isClosing || isEntering) && 'translate-x-full overflow-hidden',
      )}
      style={
        {
          '--panel-width': `${isClosing || isEntering ? 0 : panelWidth}px`,
          transitionDuration: `${PANEL_TRANSITION_MS}ms`,
        } as React.CSSProperties
      }
    >
      {!isFullscreenView && <ResizeHandle onResizeStart={() => setIsResizing(true)} />}
      <BookDetailPanel
        key={item.id}
        item={item}
        updateItem={updateItem}
        deleteItem={deleteItem}
        isFullscreen={isFullscreenView}
        showFullscreenToggle={!isMobile}
        onToggleFullscreen={() => setIsFullscreen(!isFullscreenView)}
      />
    </div>
  );
};

function ResizeHandle({ onResizeStart }: { onResizeStart: () => void }) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="상세 패널 너비 조절"
      onMouseDown={(e) => {
        e.preventDefault();
        onResizeStart();
      }}
      className="hover:bg-primary/30 absolute top-0 left-0 z-10 hidden h-full w-1.5 -translate-x-1/2 cursor-col-resize transition-colors md:block"
    />
  );
}

function BookDetailPanel({
  item,
  updateItem,
  deleteItem,
  isFullscreen,
  showFullscreenToggle,
  onToggleFullscreen,
}: {
  item: LibraryEntryListItem;
  updateItem: (patch: LibraryEntryNotePatch) => Promise<boolean>;
  deleteItem: () => Promise<boolean>;
  isFullscreen: boolean;
  showFullscreenToggle: boolean;
  onToggleFullscreen: () => void;
}) {
  const { showActionFailed } = useCommonDialog();
  const token = useAuthStore((state) => state.token);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isScrolled = useIsScrolled(scrollRef);

  const [detail, setDetail] = useState<LibraryEntryDetailItem | null>(null);
  const [detailStatus, setDetailStatus] = useState<RequestStatus>('idle');

  useEffect(() => {
    if (!token) return;

    setDetail(null);
    setDetailStatus('loading');
    LibraryService.getLibraryEntry(item.id, token).then((result) => {
      if (result.isSuccess) {
        setDetail(result.data);
        setDetailStatus('success');
      } else {
        setDetailStatus('error');
      }
    });
  }, [item.id, token]);

  // 읽기 날짜는 상세 정보에 있으므로 상세 정보에도 먼저 반영하고 저장한다. 실패하면 되돌린다
  const saveReading = async (patch: LibraryEntryNotePatch) => {
    const previous = detail;
    setDetail((current) => current && { ...current, ...patch });
    const success = await updateItem(patch);
    if (!success) {
      setDetail(previous);
      showActionFailed('저장');
    }
    return success;
  };

  // 상태를 바꾸면 비어 있는 읽기 날짜를 오늘로 채워 함께 저장한다
  // 읽는 중이 되면 시작일, 다 읽음이 되면 완독일. 다른 날짜와 순서가 어긋나면 채우지 않는다
  const handleStatusChange = async (status: ReadingStatus) => {
    // 상세를 불러오지 못해 현재 날짜를 모르면 날짜는 건드리지 않고 상태만 저장한다
    if (!detail) {
      await saveReading({ status });
      return;
    }

    const { startedAt, finishedAt } = detail;
    const today = dateToYmd(new Date());
    const shouldFillStartedAt =
      status === 'READING' && !startedAt && (!finishedAt || today <= finishedAt);
    const shouldFillFinishedAt =
      status === 'COMPLETED' && !finishedAt && (!startedAt || startedAt <= today);

    await saveReading({
      status,
      ...(shouldFillStartedAt && { startedAt: today }),
      ...(shouldFillFinishedAt && { finishedAt: today }),
    });
  };

  const handleColorChange = async (color: string) => {
    const success = await updateItem({ color });
    if (!success) showActionFailed('저장');
  };

  return (
    <div
      ref={scrollRef}
      className="border-primary/15 h-full w-full flex-col overflow-y-auto overscroll-contain border-l bg-white pb-6 md:pb-8"
    >
      <div
        className={cn(
          'sticky top-0 z-10 mb-4 border-b bg-white px-2 py-2 transition-colors md:px-3.5',
          isScrolled ? 'border-primary/15' : 'border-transparent',
        )}
      >
        <PanelToolBar
          isFullscreen={isFullscreen}
          showFullscreenToggle={showFullscreenToggle}
          onToggleFullscreen={onToggleFullscreen}
          deleteItem={deleteItem}
        />
      </div>
      <div className="mx-auto w-full max-w-2xl min-w-2xs px-6 md:px-7.5">
        <BookSummary
          item={item}
          publisher={detail?.publisher}
          publishedAt={detail?.publishedAt}
          onStatusChange={handleStatusChange}
          detailStatus={detailStatus}
          onColorChange={handleColorChange}
        />
        {detailStatus === 'idle' || detailStatus === 'loading' ? (
          <ReadingDatesSkeleton />
        ) : (
          <ReadingDates
            startedAt={detail?.startedAt ?? null}
            finishedAt={detail?.finishedAt ?? null}
            disabled={!detail}
            onChange={saveReading}
          />
        )}
        <div className="border-primary/20 mt-8 mb-6 flex flex-1 border-t" />
        <RecordView
          detail={detail}
          status={detailStatus}
          updateItem={updateItem}
          isPublic={item.isPublic}
        />
      </div>
    </div>
  );
}
