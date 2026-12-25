import { Spinner } from '@/components/common';
import { cn } from '@/lib';

interface LoadingScreenProps {
  message?: string;
  className?: string;
}

export function LoadingScreen({ message = '로딩 중...', className }: LoadingScreenProps) {
  return (
    <div
      className={cn(
        'bg-background flex min-h-screen flex-col items-center justify-center gap-4',
        className,
      )}
    >
      <Spinner className="text-primary size-10" />
      <p className="text-foreground font-serif text-lg font-bold">{message}</p>
    </div>
  );
}
