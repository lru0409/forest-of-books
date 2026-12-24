'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { CharacterCount, Placeholder } from '@tiptap/extensions';

import { Skeleton } from '@/components/ui/skeleton';

import { NOTE_TEXT_MAX_LENGTH } from '../../constants';

import { BookQuote } from './BookQuote';
import { CharacterCounter } from './CharacterCounter';
import { NoteToolbar } from './NoteToolbar';

interface NoteEditorProps {
  initialContent: string | null;
  onChange: (html: string) => void;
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
      onChange(e.getHTML());
    },
  });

  // immediatelyRender: false라서 첫 렌더(서버·하이드레이션)에는 editor가 아직 없음
  if (!editor) {
    return <NoteEditorSkeleton />;
  }

  return (
    <div className="flex flex-1 flex-col">
      <NoteToolbar editor={editor} />
      <EditorContent
        editor={editor}
        className="flex flex-1 flex-col pt-6 [&>.ProseMirror]:flex-1"
      />
      <CharacterCounter editor={editor} />
    </div>
  );
}

export function NoteEditorSkeleton() {
  return (
    <div className="animate-shimmer [--shimmer-color:var(--background)]">
      <Skeleton className="h-11.5" />
      <div className="flex flex-col gap-4 pt-7">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    </div>
  );
}
