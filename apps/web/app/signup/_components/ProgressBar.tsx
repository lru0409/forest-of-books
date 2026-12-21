'use client';

import { cn } from '@/lib';

export const ProgressBar = ({
  step,
  total,
  isSubmitting,
  onComplete,
}: {
  step: number;
  total: number;
  isSubmitting: boolean;
  onComplete?: () => void;
}) => {
  return (
    <div className="flex gap-1.5" aria-hidden="true">
      {Array.from({ length: total }, (_, index) => {
        const segmentStep = index + 1;
        const isCurrent = segmentStep === step;
        const isFilled = segmentStep < step || (isCurrent && isSubmitting);

        return (
          <div
            key={segmentStep}
            className="bg-secondary/30 h-1.5 flex-1 overflow-hidden rounded-full"
          >
            <div
              className={cn(
                'bg-primary h-full transition-[width] duration-500 ease-in-out',
                isFilled ? 'w-full' : 'w-0',
              )}
              onTransitionEnd={isCurrent && isSubmitting ? onComplete : undefined}
            />
          </div>
        );
      })}
    </div>
  );
};
