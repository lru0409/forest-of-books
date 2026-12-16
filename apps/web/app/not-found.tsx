import type { Metadata } from 'next';
import Link from 'next/link';
import { FileQuestionMark } from 'lucide-react';

import { Container } from '@/components/layout';
import { StatusNotice } from '@/components/common/StatusNotice';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = { title: '페이지를 찾을 수 없어요' };

export default function NotFound() {
  return (
    <Container>
      <StatusNotice
        className="h-full"
        icon={
          <FileQuestionMark className="text-primary size-14" strokeWidth={1.4} aria-hidden="true" />
        }
        title="페이지를 찾을 수 없어요"
        description="주소가 바뀌었거나 삭제된 페이지예요."
        action={
          <Button asChild className="mt-2 px-4" size="sm">
            <Link href="/">홈으로 가기</Link>
          </Button>
        }
      />
    </Container>
  );
}
