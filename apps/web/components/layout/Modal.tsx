import { type ReactNode } from 'react';
import {
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

type ModalProps = {
  title: string;
  content?: string | ReactNode;
  buttons?: ReactNode[];
  showCloseButton?: boolean;
  buttonLayout?: 'horizontal' | 'vertical';
  preventClose?: boolean;
};

export function Modal({
  title,
  content,
  buttons,
  showCloseButton = true,
  buttonLayout = 'horizontal',
  preventClose = false,
}: ModalProps) {
  return (
    <DialogContent
      showCloseButton={showCloseButton}
      onEscapeKeyDown={(e) => preventClose && e.preventDefault()}
      onPointerDownOutside={(e) => preventClose && e.preventDefault()}
    >
      <div className="flex min-w-0 flex-col items-center gap-3">
        <DialogTitle
          className={cn(
            'text-center text-lg font-semibold whitespace-pre-wrap',
            showCloseButton ? 'mx-8' : 'mx-2',
            content ? 'mt-2' : 'mt-5',
          )}
        >
          {title}
        </DialogTitle>
        {content &&
          (typeof content === 'string' ? (
            <DialogDescription className="text-base whitespace-pre-wrap">
              {content}
            </DialogDescription>
          ) : (
            <div className="w-full">{content}</div>
          ))}
      </div>
      {buttons && (
        <DialogFooter
          className={cn(
            buttonLayout === 'horizontal'
              ? 'flex-row gap-2 [&>*]:flex-1'
              : 'flex-col gap-2 [&>*]:w-full',
          )}
        >
          {buttons.map((button) => button)}
        </DialogFooter>
      )}
    </DialogContent>
  );
}
