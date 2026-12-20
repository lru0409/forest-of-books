// common 묶음(index)을 거치면 서버 컴포넌트(not-found 등)가 layout 묶음을 불러올 때 클라이언트 전용 컴포넌트까지 딸려 와서 깨진다
import { BackButton } from '@/components/common/BackButton';
import { Container } from './Container';

interface NarrowPageLayoutProps {
  children: React.ReactNode;
  backFallbackHref?: string; // 있으면 왼쪽 위에 돌아가기 버튼을 두고, 앞에 방문 기록이 없을 때 이 주소로 보낸다
  showBottomNav?: boolean;
}

// 설정, 프로필 수정, 책 등록처럼 가운데 좁은 한 컬럼으로 그리는 페이지
export function NarrowPageLayout({
  children,
  backFallbackHref,
  showBottomNav,
}: NarrowPageLayoutProps) {
  return (
    <Container className="flex items-start justify-center" showBottomNav={showBottomNav}>
      <div className="relative mt-16 flex min-h-[calc(100%-4rem)] w-full max-w-125 flex-col">
        {backFallbackHref && (
          <BackButton fallbackHref={backFallbackHref} className="absolute -top-9.5 left-0" />
        )}
        {children}
      </div>
    </Container>
  );
}
