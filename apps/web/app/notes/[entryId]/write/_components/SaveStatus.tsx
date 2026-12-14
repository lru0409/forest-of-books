import { CloudCheck, CloudOff } from 'lucide-react';

import { cn, formatTime } from '@/lib';

import { type DraftSaveState } from '../_hooks/useNoteDraft';

interface SaveStatusProps {
  draft: DraftSaveState;
}

export function SaveStatus({ draft }: SaveStatusProps) {
  const content =
    draft.status === 'failed'
      ? { icon: CloudOff, text: '임시저장 실패', tone: 'error' as const }
      : draft.status === 'saved'
        ? {
            icon: CloudCheck,
            text: `${formatTime(draft.savedAt)} 임시저장`,
            tone: 'muted' as const,
          }
        : null;

  return (
    <div className="flex min-w-0 flex-1 justify-end" aria-live="polite">
      {content && (
        <p
          className={cn(
            'flex h-7 min-w-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium',
            content.tone === 'error'
              ? 'bg-destructive/10 text-destructive'
              : 'bg-primary/5 text-secondary',
          )}
        >
          <content.icon className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{content.text}</span>
        </p>
      )}
    </div>
  );
}
