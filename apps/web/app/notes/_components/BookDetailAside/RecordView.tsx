import { type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight, PenLine, TriangleAlert } from 'lucide-react';

import {
  cn,
  formatDate,
  type LibraryEntryDetailItem,
  type LibraryEntryNotePatch,
  type RequestStatus,
} from '@/lib';
import { RatingStars, StatusNotice } from '@/components/common';
import { Button, Switch } from '@/components/ui';
import { Skeleton } from '@/components/ui/skeleton';
import { Modal } from '@/components/layout';
import { useDialog } from '@/context/dialog';
import { useCommonDialog } from '@/lib/hooks/useCommonDialog';

interface RecordViewProps {
  detail: LibraryEntryDetailItem | null;
  status: RequestStatus;
  updateItem: (patch: LibraryEntryNotePatch) => Promise<boolean>;
  isPublic: boolean;
}

export const RecordView = ({ detail, status, updateItem, isPublic }: RecordViewProps) => {
  const { openDialog, closeDialog } = useDialog();
  const { showActionFailed } = useCommonDialog();

  const onTogglePublic = async (nextIsPublic: boolean) => {
    if (!nextIsPublic) {
      const success = await updateItem({ isPublic: false });
      if (!success) showActionFailed('저장');
      return;
    }

    openDialog(
      <Modal
        title="이 기록을 공개할까요?"
        content={'공개로 전환하면 다른 사용자도\n이 기록을 볼 수 있어요.'}
        buttons={[
          <Button key="cancel" variant="outline" onClick={closeDialog}>
            취소
          </Button>,
          <Button
            key="confirm"
            onClick={async () => {
              closeDialog();
              const success = await updateItem({ isPublic: true });
              if (!success) showActionFailed('저장');
            }}
          >
            공개
          </Button>,
        ]}
      />,
    );
  };

  if (status === 'idle' || status === 'loading') {
    return <RecordViewSkeleton />;
  }

  if (status === 'error' || !detail) {
    return (
      <StatusNotice
        className="min-h-[60vh]"
        icon={
          <TriangleAlert className="text-primary size-14" strokeWidth={1.6} aria-hidden="true" />
        }
        title="상세 정보를 불러오지 못했어요"
        description="잠시 후 다시 시도해주세요."
      />
    );
  }

  const { id, rating, noteTitle, note, recordCreatedAt, recordUpdatedAt } = detail;
  const hasRecord = rating !== null || !!noteTitle || !!note;

  return (
    <>
      <RecordHeader
        entryId={id}
        hasRecord={hasRecord}
        isPublic={isPublic}
        onTogglePublic={onTogglePublic}
      />

      <article className="flex flex-col gap-4">
        {rating !== null ? (
          <RatingStars value={rating} size="sm" />
        ) : (
          <EmptySlot>별점을 아직 매기지 않았어요</EmptySlot>
        )}
        {noteTitle ? (
          <p className="text-primary font-serif text-[26px] leading-[1.3] font-bold tracking-tight break-keep">
            {noteTitle}
          </p>
        ) : (
          <EmptySlot>제목을 아직 쓰지 않았어요</EmptySlot>
        )}
        {note ? (
          <div
            className="note-content mt-2"
            dangerouslySetInnerHTML={{ __html: note }} // 서버가 저장 시점에 허용 태그만 남기도록 sanitize한 HTML
          />
        ) : (
          <EmptySlot className="py-10">노트를 아직 쓰지 않았어요</EmptySlot>
        )}
      </article>

      {hasRecord && recordCreatedAt && (
        <RecordDates createdAt={recordCreatedAt} updatedAt={recordUpdatedAt} />
      )}
    </>
  );
};

interface RecordHeaderProps {
  entryId: string;
  hasRecord: boolean;
  isPublic: boolean;
  onTogglePublic: (isPublic: boolean) => void;
}

const HEADER_CHIP_CLASS =
  'text-primary bg-primary/5 hover:bg-primary/10 focus-visible:ring-ring/50 flex h-9 shrink-0 items-center rounded-md transition-colors outline-none focus-visible:ring-3';

function RecordHeader({ entryId, hasRecord, isPublic, onTogglePublic }: RecordHeaderProps) {
  return (
    <div className="mb-6 flex items-center gap-2">
      <h3 className="sr-only">내 기록</h3>
      <label className="bg-primary/5 hover:bg-primary/10 flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 transition-colors">
        <Switch
          checked={isPublic}
          onCheckedChange={onTogglePublic}
          aria-label={isPublic ? '기록 비공개로 전환' : '기록 공개로 전환'}
        />
        <span className="text-sm font-semibold whitespace-nowrap">
          {isPublic ? '공개 중' : '나만 보는 중'}
        </span>
      </label>
      <Link
        href={`/notes/${entryId}/write`}
        className={cn(HEADER_CHIP_CLASS, 'gap-1.5 px-3 text-sm font-semibold whitespace-nowrap')}
      >
        <PenLine className="size-4" aria-hidden="true" />
        {hasRecord ? '수정하기' : '기록 쓰기'}
      </Link>
      {/* 공개 중일 때만 다른 사람에게 보이는 포스트로 갈 수 있다 */}
      {isPublic && (
        <Link
          href={`/posts/${entryId}`}
          aria-label="포스트로 보기"
          title="포스트로 보기"
          className={cn(HEADER_CHIP_CLASS, 'ml-auto w-9 justify-center')}
        >
          <ArrowUpRight className="size-4.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

function RecordDates({ createdAt, updatedAt }: { createdAt: string; updatedAt: string | null }) {
  const createdDate = formatDate(createdAt);
  const updatedDate = updatedAt && formatDate(updatedAt);

  return (
    <p className="text-secondary mt-5 text-sm">
      {createdDate} 작성
      {updatedDate && updatedDate !== createdDate && ` · ${updatedDate} 수정`}
    </p>
  );
}

function EmptySlot({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <p
      className={cn(
        'border-primary/40 text-secondary rounded-lg border border-dashed px-4 py-3 text-center font-serif text-sm font-bold',
        className,
      )}
    >
      {children}
    </p>
  );
}

function RecordViewSkeleton() {
  return (
    <div role="status" aria-label="내 기록을 불러오는 중" className="animate-shimmer">
      <div className="mb-6 flex items-center gap-2">
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-8.5 w-3/5" />
        <div className="mt-2 flex flex-col gap-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-3/5" />
        </div>
      </div>
    </div>
  );
}
