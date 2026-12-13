'use client';

import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { CharacterCount, Placeholder } from '@tiptap/extensions';

import { cn, formatCount } from '@/lib/utils';

import { NOTE_TEXT_MAX_LENGTH } from '../../constants';

import { BookQuote } from './BookQuote';
import { NoteToolbar } from './NoteToolbar';

export interface NoteEditorChange {
  html: string;
  isEmpty: boolean;
  characters: number;
}

interface NoteEditorProps {
  initialContent: string | null;
  onChange: (change: NoteEditorChange) => void;
}

export function NoteEditor({ initialContent, onChange }: NoteEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        blockquote: false,
        code: false,
        codeBlock: false,
        link: false,
      }),
      BookQuote,
      Placeholder.configure({
        placeholder: '책을 읽으며 떠오른 생각을 자유롭게 적어보세요.',
      }),
      CharacterCount.configure({ limit: NOTE_TEXT_MAX_LENGTH }),
    ],
    content: initialContent ?? '',
    editorProps: {
      scrollThreshold: { top: 0, right: 0, bottom: 96, left: 0 },
      scrollMargin: { top: 0, right: 0, bottom: 96, left: 0 },
      attributes: {
        class: 'note-content',
        'aria-label': '본문',
        'aria-multiline': 'true',
        role: 'textbox',
      },
    },
    onUpdate: ({ editor: e }) => {
      onChange({
        html: e.getHTML(),
        isEmpty: e.isEmpty,
        characters: e.storage.characterCount.characters(),
      });
    },
  });

  const characters = useEditorState({
    editor,
    selector: ({ editor: e }) => e?.storage.characterCount.characters() ?? 0,
  });

  // immediatelyRender: false라서 첫 렌더(서버·하이드레이션)에는 editor가 아직 없음
  if (!editor) {
    return null;
  }

  const count = characters ?? 0;
  const isAtLimit = count >= NOTE_TEXT_MAX_LENGTH;

  return (
    <div className="flex flex-1 flex-col">
      <NoteToolbar editor={editor} />
      <EditorContent
        editor={editor}
        className="flex flex-1 flex-col pt-6 [&>.ProseMirror]:flex-1"
      />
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
    </div>
  );
}
