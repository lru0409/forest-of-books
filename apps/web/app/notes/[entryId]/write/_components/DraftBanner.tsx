import { formatRelativeTime } from '@/lib';
import { Button } from '@/components/ui';

interface DraftBannerProps {
  savedAt: string;
  onRestore: () => void;
  onDiscard: () => void;
}

export function DraftBanner({ savedAt, onRestore, onDiscard }: DraftBannerProps) {
  return (
    <div
      role="status"
      className="border-secondary/40 bg-primary-foreground/50 mb-8 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border px-4 py-3"
    >
      <p className="text-primary flex-1 text-sm">
        {formatRelativeTime(savedAt)}에 작성 중이던 글이 있어요.
      </p>
      <div className="flex gap-1.5">
        <Button size="sm" variant="outline" className="h-8 text-sm" onClick={onDiscard}>
          삭제
        </Button>
        <Button size="sm" className="h-8 text-sm" onClick={onRestore}>
          불러오기
        </Button>
      </div>
    </div>
  );
}
