import { useState, type ReactNode } from 'react';
import { type Editor, useEditorState } from '@tiptap/react';
import {
  Bold,
  BookmarkPlus,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Minus,
  Quote,
  Strikethrough,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui';

const PAGE_MAX_LENGTH = 5;

export function NoteToolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      strike: e.isActive('strike'),
      quote: e.isActive('blockquote'),
      quotePage: (e.getAttributes('blockquote').page as string | null) ?? null,
      bulletList: e.isActive('bulletList'),
      orderedList: e.isActive('orderedList'),
    }),
  });

  const chain = () => editor.chain().focus();

  return (
    <div
      role="toolbar"
      aria-label="본문 서식"
      className="bg-background border-primary/15 sticky top-[var(--note-toolbar-offset,0px)] z-10 flex items-center gap-0.5 overflow-x-auto border-y px-2 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <ToolButton
        label="제목"
        active={state.h2}
        onClick={() => chain().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 />
      </ToolButton>
      <ToolButton
        label="소제목"
        active={state.h3}
        onClick={() => chain().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 />
      </ToolButton>
      <Divider />
      <ToolButton label="굵게" active={state.bold} onClick={() => chain().toggleBold().run()}>
        <Bold />
      </ToolButton>
      <ToolButton label="기울임" active={state.italic} onClick={() => chain().toggleItalic().run()}>
        <Italic />
      </ToolButton>
      <ToolButton label="취소선" active={state.strike} onClick={() => chain().toggleStrike().run()}>
        <Strikethrough />
      </ToolButton>
      <Divider />
      <ToolButton
        label="책 속 문장 인용"
        active={state.quote}
        onClick={() => chain().toggleBlockquote().run()}
      >
        <Quote />
      </ToolButton>
      {state.quote && <QuotePageButton editor={editor} page={state.quotePage} />}
      <ToolButton
        label="글머리 목록"
        active={state.bulletList}
        onClick={() => chain().toggleBulletList().run()}
      >
        <List />
      </ToolButton>
      <ToolButton
        label="번호 목록"
        active={state.orderedList}
        onClick={() => chain().toggleOrderedList().run()}
      >
        <ListOrdered />
      </ToolButton>
      <ToolButton label="구분선" onClick={() => chain().setHorizontalRule().run()}>
        <Minus />
      </ToolButton>
    </div>
  );
}

function QuotePageButton({ editor, page }: { editor: Editor; page: string | null }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');

  const apply = (next: string | null) => {
    editor.chain().focus().setQuotePage(next).run();
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setValue(page ?? '');
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={page ? `인용 쪽수 수정 (현재 ${page}쪽)` : '인용 쪽수 추가'}
          className="text-secondary hover:bg-primary-foreground/60 hover:text-primary flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors"
        >
          {page ? `p. ${page}` : <BookmarkPlus className="size-4" aria-hidden="true" />}
          {!page && '쪽수'}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 rounded-xl p-3">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            apply(value ? value : null);
          }}
        >
          <label htmlFor="quote-page" className="text-primary text-sm font-medium">
            몇 쪽에 있는 문장인가요?
          </label>
          <input
            id="quote-page"
            inputMode="numeric"
            autoFocus
            value={value}
            onChange={(e) =>
              // 숫자만 남기고 앞자리 0은 뗀다
              setValue(
                e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, PAGE_MAX_LENGTH),
              )
            }
            placeholder="예: 123"
            className="border-input focus:border-primary h-9 rounded-md border bg-white px-3 text-sm outline-none"
          />
          <div className="flex justify-end gap-1.5">
            {page && (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => apply(null)}
                className="flex-1"
              >
                지우기
              </Button>
            )}
            <Button type="submit" size="xs" className="flex-1">
              적용
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

function ToolButton({
  label,
  active = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()} // 버튼을 눌러도 에디터 선택 영역이 풀리지 않게 한다
      onClick={onClick}
      className={cn(
        'text-secondary hover:bg-primary-foreground/60 hover:text-primary flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors [&_svg]:size-4.5',
        active && 'bg-primary-foreground text-primary',
      )}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span aria-hidden="true" className="bg-primary/15 mx-1 h-5 w-px shrink-0" />;
}
