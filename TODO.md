# TODO

## 인증 (Auth)

- [ ] httpOnly 쿠키 기반 토큰 관리로 전환
  - access token을 httpOnly 쿠키로 발급 (`apps/api/src/auth/auth.service.ts`)
  - refresh token 발급/로테이션 추가
  - `apps/api/src/auth/guards/jwt-auth.guard.ts`에서 쿠키 기반 토큰 파싱으로 변경
  - `apps/web/store/authStore.ts`는 user 상태만 남기고 토큰은 store에서 제거 (XSS 방지)
  - `apps/web/lib/api-request.ts`: `credentials: 'include'` 기본값화, 수동 Authorization 헤더 첨부 제거
- [ ] 인증 이메일 발신 도메인 실제 값으로 교체 (`apps/api/src/auth/email-verification.service.ts`)

- [ ] 최근 로그인 방식 알려주는 장치 추가

## 보안/입력 검증

- [ ] `ValidationPipe`에 `whitelist: true` 적용 (`apps/api/src/main.ts`)
  - 지금은 DTO에 없는 필드도 남아서 `library.service.ts`의 `book.create({ ...dto.book })`에 `id`, `createdAt` 같은 컬럼이 섞여 들어갈 수 있음 (코드상 추정, 미검증)
  - 또는 `create`에 필드를 명시해서 넘기기
- [ ] `POST /library`의 `book`을 서버가 검증하지 않아 임의 정보로 isbn을 선점/오염시킬 수 있음 (먼저 등록된 값이 모두에게 공유됨)
  - 알라딘 조회로 isbn 정보 검증, isbn 형식 검증, 신뢰할 수 없는 책은 공유하지 않기, 어드민 수정 기능 중 검토

## 커뮤니티

- [ ] 좋아요/조회수 큰 숫자 축약 표시 (예: 1.3천, 1.5만). `apps/web/lib/utils.ts`의 `formatCount`를 `Intl.NumberFormat('ko-KR', { notation: 'compact' })`로 교체
- [ ] 계정 삭제 시 다른 노트의 `likeCount` 보정 (`apps/api/src/users/users.service.ts`의 `deleteMe`)
  - `Like`는 유저 삭제 때 cascade로 지워지지만 `LibraryEntry.likeCount`는 그대로라서 실제보다 크게 남음 (인기 정렬, 표시 개수에 영향)
  - 삭제 트랜잭션 안에서 그 유저의 좋아요를 노트별로 집계(`groupBy`)해서 `likeCount`를 감소시키기
  - 어긋남을 바로잡는 안전망으로 `likeCount = Like 개수` 재계산 스케줄러(`@nestjs/schedule`)도 검토
- [ ] 인기 책의 좋아요 수가 책 자체가 받은 좋아요로 오해될 수 있음
  - 지금 숫자는 최근 30일 동안 쓰인 공개 노트들의 좋아요 합 (`apps/api/src/community/community.service.ts`의 `getPopularBooks`)
  - 임시로 패널에 '최근 30일 공개 노트 기준' 안내와 스크린리더 라벨('공개 노트', '노트 좋아요')을 달아둠
  - 책 자체에 좋아요를 누르는 기능을 추가하고, 인기 책 목록에는 그 수를 보여주는 방식 검토 (순위 기준을 바꿀지도 함께 결정)

## 책 정보 API

- [ ] 알라딘 OpenAPI 종료 대응 (책 검색이 지금 동작하지 않음)
  - 알라딘 공지상 2026-10-30에 기존 인증키 호출 종료 ([공지](https://blog.aladin.co.kr/openapi/17486624))
  - 2026-12-04 직접 호출 결과: `errorCode 999`, "www.aladin.co.kr 도메인을 통한 OpenAPI서비스는 종료되었습니다." (`aladin.co.kr`, `ttb.aladin.co.kr`도 같음)
  - 영향: `apps/api/src/books/books.service.ts`의 `search`, `notes/add` 책 검색, 장르 매핑(`map-aladin-category-to-genre`)
  - 대체 후보 비교 후 교체: 카카오 책 검색, 네이버 책 검색, 국립중앙도서관 (장르/카테고리 제공 여부, 표지, 설명 필드, 호출 제한)
- [ ] 책 상세에 책 소개(설명) 표시
  - 알라딘은 종료돼서 불가. 기본형도 목차·소개는 제공하지 않았고 프리미엄만 제공했음
  - 대체 API의 설명 필드(카카오 `contents`, 네이버 `description` 등, 둘 다 요약 수준)로 가능한지 위 교체 때 같이 확인
  - 저장 방식 결정: 등록 시 `Book`에 컬럼으로 저장 vs 상세 진입 시 조회. 출처 표기 조건도 확인

## 책 상세

- [ ] 진입 전에 이미 아는 책 정보로 먼저 그리고, 추가 정보만 로딩 처리 (스켈레톤 로딩 도입 때 같이)
  - 피드, 순위, 커뮤니티 패널, 노트 상세에서 책을 눌러 들어오면 제목·저자·표지·장르는 이미 있음
  - 그 정보로 헤더를 바로 그리고, 통계(평균 별점, 읽는 중, 다 읽음), 내 노트, 공개 노트 목록만 스켈레톤
  - 주소로 바로 들어오거나 새로고침하면 넘겨받은 정보가 없으므로 전체 로딩은 그대로 필요
  - 넘기는 방법 검토: 클라이언트 캐시(TanStack Query `initialData`/`placeholderData`) 또는 이동 직전 store에 책 요약 저장. 쿼리스트링은 주소가 지저분해지고 위조 가능해서 제외

## 프로필

- [ ] 뱃지 API 연동 (백엔드 뱃지 시스템 + 유저별 획득/선택 뱃지 조회, 현재 `MOCK_BADGES` 사용 중)
- [ ] BookList에서 아이템 클릭 시 처리

## 테스트

- [ ] 웹 테스트 프레임워크 도입 (Vitest + Testing Library, E2E는 Playwright)
- [ ] 테스트를 turbo 파이프라인 및 GitHub Actions CI에 연결

## 공통 컴포넌트화

- [ ] 뒤로가기 버튼: 페이지 좌상단 '돌아가기' 버튼 (`settings/delete-account`, `settings/password`, `notes/add`, `profile/edit`)
- [ ] 페이지 제목 + 설명 헤더 (`settings`, `settings/password`, `settings/delete-account`, `profile/edit`, `notes/add`, `signup` 각 스텝)
- [ ] 좁은 단일 컬럼 페이지 레이아웃 래퍼 (`settings/password`, `settings/delete-account`, `notes/add`, `profile/edit`)
- [ ] 폼 필드: 라벨 + 힌트 + 에러 메시지 (`settings/password`, `settings/delete-account`, `signup`, `notes/add` 수동 등록)
- [ ] 폼 제출 에러 메시지 (`profile/edit`, `settings/password`, `settings/delete-account`)
- [ ] 알림/확인 모달 호출 중복 (`settings/delete-account`, `notes/add`, `notes` 패널 툴바, `signup`)
- [ ] 로딩 스피너 표시 (`notes`, `profile`, `notes/add` 검색, 팔로우 목록 모달)
- [ ] 스켈레톤 로딩 도입: 목록·카드가 불러오는 동안 실제 모양의 자리표시를 보여주기 (피드, 커뮤니티 패널, 순위, 노트, 프로필 등 전반)
  - shadcn `skeleton` 컴포넌트 활용 (`apps/web/components/ui/skeleton.tsx`)
- [ ] 프로필 아바타 원형 이미지 (`profile/[userId]` ProfileCard, `ProfileImageOverlay`, `ProfileFieldsSection`)
- [ ] 회원가입 스텝 하단 이전/다음 버튼 (`signup` 이메일·프로필 스텝)
- [ ] `notes/add` 책 검색(`SearchTab/useBookSearch.ts`)을 `useCursorList`로 교체해 무한 스크롤 로직 중복 제거
  - 검색 API는 page/total 방식이라 `fetchPage`에서 page ↔ cursor 변환 필요 (`nextCursor = page * limit < total ? String(page + 1) : null`)
  - 검색어가 비어 있는 idle 상태: 검색어가 있을 때만 결과 컴포넌트를 마운트하고 그 안에서 훅 사용 (`resetKey`는 디바운스된 검색어)

## 운영/어드민

- [ ] 어드민 페이지: 고아 프로필 이미지 수동 정리 트리거 (`apps/api/src/upload/upload.service.ts`)
- [ ] 어드민 페이지: 만료된 이메일 인증 코드 수동 정리 트리거 (`apps/api/src/auth/email-verification.service.ts`)

- [ ] 비로그인 전환 시 로그인 시에만 보여줘야 할 다이얼로그 닫기
- [ ] 계정 연동(이메일 계정 + 소셜 등)을 도입할지 고민 필요
