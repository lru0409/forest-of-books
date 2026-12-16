'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TriangleAlert } from 'lucide-react';

import { Container } from '@/components/layout';
import { StatusNotice } from '@/components/common';
import { Button } from '@/components/ui/button';

interface ErrorPageProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

// 페이지를 그리다 예상치 못한 에러가 났을 때 보여주는 화면
export default function ErrorPage({ error, unstable_retry }: ErrorPageProps) {
  const isHome = usePathname() === '/';

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container>
      <StatusNotice
        className="h-full"
        icon={
          <TriangleAlert className="text-primary size-12" strokeWidth={1.6} aria-hidden="true" />
        }
        title="문제가 발생했어요"
        description="잠시 후 다시 시도해주세요."
        action={
          <div className="mt-2 flex gap-2">
            <Button className="px-4" size="sm" onClick={() => unstable_retry()}>
              다시 시도
            </Button>
            {!isHome && (
              <Button asChild className="px-4" size="sm" variant="outline">
                <Link href="/">홈으로 가기</Link>
              </Button>
            )}
          </div>
        }
      />
    </Container>
  );
}
