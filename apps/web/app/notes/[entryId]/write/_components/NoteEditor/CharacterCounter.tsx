import { type Editor, useEditorState } from '@tiptap/react';

import { cn, formatCount } from '@/lib/utils';

import { NOTE_TEXT_MAX_LENGTH } from '../../constants';

export function CharacterCounter({ editor }: { editor: Editor }) {
  const count = useEditorState({
    editor,
    selector: ({ editor: e }) => e.storage.characterCount.characters(),
  });
  const isAtLimit = count >= NOTE_TEXT_MAX_LENGTH;

  return (
    <>
      <p
        className={cn(
          'text-secondary mt-4 self-end py-1.5 font-sans text-xs tabular-nums',
          isAtLimit && 'text-destructive',
        )}
      >
        {formatCount(count)} / {formatCount(NOTE_TEXT_MAX_LENGTH)}
      </p>
      {isAtLimit && (
        <p role="status" className="sr-only">
          최대 글자 수에 도달했어요.
        </p>
      )}
    </>
  );
}
