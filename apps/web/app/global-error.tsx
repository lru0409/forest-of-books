'use client';

import './globals.css';
import { useEffect } from 'react';
import { TriangleAlert } from 'lucide-react';

import { SITE_NAME } from '@/lib/metadata';
import { fontVariables } from '@/lib/fonts';
import { StatusNotice } from '@/components/common';
import { Button } from '@/components/ui/button';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

export default function GlobalError({ error, unstable_retry }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="ko" className={fontVariables}>
      <body>
        <title>{`문제가 발생했어요 | ${SITE_NAME}`}</title>
        <main className="flex h-dvh items-center justify-center px-6">
          <StatusNotice
            icon={
              <TriangleAlert
                className="text-primary size-12"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            }
            title="문제가 발생했어요"
            description="잠시 후 다시 시도해주세요."
            action={
              <div className="mt-2 flex gap-2">
                <Button className="px-4" size="sm" onClick={() => unstable_retry()}>
                  다시 시도
                </Button>
                <Button asChild className="px-4" size="sm" variant="outline">
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                  <a href="/">홈으로 가기</a>
                </Button>
              </div>
            }
          />
        </main>
      </body>
    </html>
  );
}
