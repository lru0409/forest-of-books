# apps/web — Next.js FE

루트 CLAUDE.md도 함께 참고.

## 핵심 결정

- **App Router만 사용** (Pages Router 사용 금지). Next.js 16 기준.
- **Server Components 기본**. 클라이언트 상태·이벤트 필요할 때만 `"use client"` 추가.
- **반응형**: Tailwind의 mobile-first 방식을 따름. base 스타일 = 모바일, `sm:` / `md:` / `lg:`로 tablet/PC 스타일 추가. 디자인 기획은 PC 레이아웃 우선이지만 코드는 모바일부터 작성.

## 디렉토리 구조

```
app/              라우트 (레이아웃, 페이지, loading, error)
components/       공유 UI 컴포넌트
components/ui/    shadcn/ui 자동 생성 컴포넌트 (직접 편집 가능)
lib/              유틸, 헬퍼, 상수
```

## 기술 스택

| 역할            | 도구                     |
| --------------- | ------------------------ |
| UI 컴포넌트     | shadcn/ui + Radix UI     |
| 스타일링        | Tailwind CSS v4          |
| 상태관리 (전역) | Zustand (`store/`)       |
| 테스트          | Vitest + Testing Library |
| E2E             | Playwright ❓ 미설치     |

## shadcn/ui 컴포넌트 추가

```bash
pnpm dlx shadcn@latest add <component>   # apps/web 디렉토리에서 실행
```

`components/ui/`에 자동 생성됨. 프로젝트 필요에 따라 직접 수정 가능.

## Tailwind CSS v4 주의

- v4 문법 사용 (`@import "tailwindcss"` 등). v3 문법 혼용 금지.
- 유틸리티 클래스 조합 시 `cn()` (`lib/utils.ts`) 사용.

## 컴포넌트 파일 구성

- 상위 컴포넌트와 그 안에서만 쓰는 하위 컴포넌트가 둘 다 단순하면 파일을 나누지 않고 같은 파일에 작성하는 것을 먼저 고려한다.
- 컴포넌트 폴더 안에 파일이 하나뿐이면 폴더를 없애고 단일 파일로 바꾸는 것을 고려한다 (예: `Foo/index.tsx` → `Foo.tsx`).

## 스켈레톤 로딩

- 컴포넌트의 스켈레톤은 별도 파일로 만들지 않고 **그 컴포넌트와 같은 파일**에 `<컴포넌트명>Skeleton`으로 추가 (예: `FeedList.tsx`의 `FeedListSkeleton`). 위치는 **파일 맨 하단**.
- `components/ui/skeleton.tsx`의 `Skeleton`을 조합해서 만들고, 실제 컴포넌트와 높이·간격을 맞춘다.
- 조각들을 감싸는 요소(카드, 목록)에 `animate-shimmer`를 준다. 조각 하나하나에는 주지 않는다. 감싸는 요소 없이 조각 하나로 끝나는 스켈레톤이면 그 조각에 직접 준다 (예: `SegmentedToggleSkeleton`).
- 흰 카드가 아니라 페이지 배경 위에 바로 놓이면 `[--shimmer-color:var(--background)]`도 함께 준다. 띠 색이 배경과 달라 줄무늬로 보이는 것을 막는다.
- 데이터에 따라 달라지는 모양을 모두 재현하지 않고 대표 모양 하나만 만든다.

## 비동기 상태

- 불러오기 상태는 `status`라는 이름으로 `idle | loading | success | error`를 쓴다 (`RequestStatus`). `isLoading`, `isError` 같은 boolean을 여러 개 두지 않는다.
  - `idle`: 아직 요청하지 않음 (`enabled: false` 등). 요청을 미루는 경우가 없으면 생략하고 `loading`부터 시작한다.
  - `notFound`처럼 화면이 달라지는 결과는 필요한 곳에서 추가한다 (예: `usePost`).
- 커서 목록은 `useCursorList`의 `viewState`(`loading | error | empty | results`)를 쓴다.
- 새 상태 이름을 만들기 전에 비슷한 기존 훅을 먼저 확인하고 맞춘다.

## API 실패 처리

- 실패 종류는 `statusCode`로 먼저 나눈다. 그 요청에서 같은 `statusCode`가 여러 실패에 쓰일 때만 `errorCode`를 함께 검사한다. `errorCode`만으로 나누지 않는다.
  - 예: 404가 '가입되지 않은 이메일' 하나뿐이면 `result.statusCode === 404`
  - 예: 400이 여러 개면 `result.statusCode === 400 && result.errorCode === 'EMAIL_VERIFICATION_CODE_MISMATCH'`

## 웹 표준 & 접근성

- 시맨틱 HTML 태그 우선 (`<main>`, `<nav>`, `<article>` 등)
- 인터랙티브 요소에 `aria-*` 속성 명시
- 이미지 `alt` 필수

## 성능 목표

- 주요 페이지 LCP 3초 이내
- Vercel Analytics로 Core Web Vitals 수집
