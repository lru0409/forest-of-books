import { Share } from 'lucide-react';

import { cn } from '@/lib';
import { sharePost } from '@/lib/share-post';

interface ShareButtonProps {
  entryId: string;
  title: string;
  text?: string | null;
  className?: string;
}

export function ShareButton({ entryId, title, text, className }: ShareButtonProps) {
  return (
    <button
      type="button"
      aria-label="노트 공유"
      title="노트 공유"
      onClick={() => sharePost({ entryId, title, text })}
      className={cn(
        'text-primary/70 hover:text-primary focus-visible:ring-ring/50 -mx-1.5 flex cursor-pointer items-center rounded-md px-1.5 py-1 transition-colors outline-none focus-visible:ring-3',
        className,
      )}
    >
      <Share className="size-[18px]" aria-hidden="true" />
    </button>
  );
}
