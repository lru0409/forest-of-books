# TODO

## 인증 (Auth)

- [ ] httpOnly 쿠키 기반 토큰 관리로 전환
  - access token을 httpOnly 쿠키로 발급 (`apps/api/src/auth/auth.service.ts`)
  - refresh token 발급/로테이션 추가
  - `apps/api/src/auth/guards/jwt-auth.guard.ts`에서 쿠키 기반 토큰 파싱으로 변경
  - `apps/web/store/authStore.ts`는 user 상태만 남기고 토큰은 store에서 제거 (XSS 방지)
  - `apps/web/lib/api-request.ts`: `credentials: 'include'` 기본값화, 수동 Authorization 헤더 첨부 제거
  - 로그아웃 API(`POST /auth/logout`) 추가: 쿠키 삭제 + refresh token 폐기. 지금 로그아웃은 클라이언트 상태만 지움
- [ ] 비밀번호 찾기/재설정: 이메일 가입자가 비밀번호를 잊으면 복구 수단이 없음
  - 기존 이메일 인증 코드(`email-verification.service.ts`) 재사용 또는 재설정 링크 토큰 방식 검토
  - 로그인 화면에 '비밀번호 찾기' 진입점 추가. 소셜 전용 계정은 안내 문구로 처리
- [ ] 인증 이메일 발신 도메인 실제 값으로 교체 (`apps/api/src/auth/email-verification.service.ts`)

- [ ] 최근 로그인 방식 알려주는 장치 추가

## 보안/입력 검증

- [ ] `ValidationPipe`에 `whitelist: true` 적용 (`apps/api/src/main.ts`)
  - `library.service.ts`의 book 생성은 필드를 명시해서 넘기도록 바꿨음. 다른 곳에도 spread로 DTO를 넘기는지 확인
- [ ] `POST /library`의 `book`을 서버가 검증하지 않아 임의 정보로 isbn을 선점/오염시킬 수 있음 (먼저 등록된 값이 모두에게 공유됨)
  - 국립중앙도서관 서지정보(이미 장르 추정에 사용) 조회로 isbn 정보 검증, isbn 형식 검증, 신뢰할 수 없는 책은 공유하지 않기, 어드민 수정 기능 중 검토
- [ ] rate limit 적용: `ThrottlerModule`만 등록돼 있고 `APP_GUARD`가 없어서 지금은 조회수 API에만 걸려 있음
  - `ThrottlerGuard`를 전역 가드로 등록(기본 60회/분)하고, 민감한 엔드포인트는 `@Throttle`로 더 엄격하게
  - `POST /auth/login`: 비밀번호 무차별 대입 방지
  - `POST /auth/email-verifications`: 아무 이메일 주소로 메일을 반복 발송시킬 수 있음 (메일 서비스 비용·쿼터 소모, 타인 메일함 스팸, 발신 도메인 평판 하락). IP 제한 + 같은 이메일 재발송 쿨다운(예: 60초)
  - `POST /auth/email-verifications/verify`: 코드당 5회 제한은 있지만 재발송하면 새 코드로 다시 시도 가능. 발송 제한과 함께 IP 제한
  - `POST /auth/register`, `POST /auth/social/register`: 봇 대량 가입 방지
  - `PATCH /users/me/password`: 현재 비밀번호 대입 방지 (토큰 탈취 상황)
  - `GET /books/search`, `POST /library`: 외부 API(카카오 책 검색, 국립중앙도서관) 쿼터 소모
  - `POST /upload/profile-image`: 스토리지 비용
  - `GET /auth/check-nickname`: 닉네임 대량 조회 (우선순위 낮음)
- [ ] `helmet` 적용 (`apps/api/src/main.ts`): 보안 관련 HTTP 응답 헤더를 한 번에 설정하는 Express 미들웨어
  - `X-Powered-By` 제거, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `X-Frame-Options` 등
  - API는 JSON만 응답해서 효과가 크진 않지만 설정 한 줄로 기본 방어가 생김

## 독서 기록

- [ ] 반별점 저장 실패: `RatingInput`(`apps/web/app/notes/[entryId]/write/_components/RatingInput.tsx`)은 드래그하면 0.5 단위 값을 내지만, API(`@IsInt @Min(1) @Max(5)`)와 DB(`rating Int?`)는 1~5 정수만 받음
  - 반별점을 지원할지(DB 타입·검증·표시 변경) 정수만 받을지(입력을 정수로 스냅) 결정 필요
- [ ] 별점 지우는 방법이 드러나지 않음: 지금은 별을 맨 왼쪽까지 끌거나 ← 키로 0까지 내려야 별점 없음(`null`)이 됨 (0점은 유효한 별점이 아님, 1~5만 허용)
  - 같은 별을 다시 누르면 지우기, 또는 별점 옆에 '지우기' 버튼 추가 검토
- [ ] 기록 작성·수정 시각이 없음: `LibraryEntry.createdAt`은 책을 서재에 담은 시점, `updatedAt`은 상태·색상·공개 여부만 바꿔도 갱신돼서 기록 날짜로 쓸 수 없음 (서재 패널에서 날짜 표시를 뺀 상태)
  - 별점·제목·노트가 바뀔 때만 갱신되는 `recordUpdatedAt`(필요하면 처음 기록한 시점도) 필드 추가 후 서재 패널에 다시 표시
  - 같은 문제: 포스트 상세 날짜(`createdAt`), 작성 페이지 임시저장 비교(`entry.updatedAt`)
- [ ] 읽기 시작일/완독일 기록: 상태를 '읽는 중'/'다 읽음'으로 바꿀 때 자동 기록, 사용자가 직접 수정 가능
  - DB: `LibraryEntry.startedAt`, `finishedAt`. 보류 뱃지 '첫 문장 킬러' 판정에도 필요
- [ ] 독서 진행률: 읽은 쪽수(또는 퍼센트) 기록, 서재·카드에 진행 바 표시
  - 카카오 책 검색 응답에 쪽수가 없어서 전체 쪽수 입력 방식 결정 필요 (직접 입력 또는 퍼센트만)
- [ ] 책 출간일 저장: 카카오 책 검색 응답의 `datetime`을 버리고 있음
  - DB: `Book.publishedAt`. 책 상세에 표시하고 보류 뱃지 '고전러버'/'얼리어답터' 판정에 활용
- [ ] 연간 독서 목표: "올해 N권 읽기" 목표를 정하고 완독할 때마다 진행률 표시 (예: 프로필에 12/24권 · 50% 진행 바)
  - 완독일(`finishedAt`)이 있어야 올해 완독 수를 셀 수 있어서 '읽기 시작일/완독일 기록' 이후 진행
  - DB: `ReadingGoal(userId, year, targetCount)`. 목표 설정 화면, 진행 표시, 달성 뱃지 검토

## 커뮤니티

- [ ] 좋아요/조회수 큰 숫자 축약 표시 (예: 1.3천, 1.5만). `apps/web/lib/utils.ts`의 `formatCount`를 `Intl.NumberFormat('ko-KR', { notation: 'compact' })`로 교체
  - 노트 에디터 글자수 카운터(`NoteEditor`)도 `formatCount`를 써서 정확한 숫자가 필요함. 교체할 때 축약용 함수를 따로 만들거나 카운터는 기존 방식 유지
- [ ] 계정 삭제 시 다른 노트의 `likeCount` 보정 (`apps/api/src/users/users.service.ts`의 `deleteMe`)
  - `Like`는 유저 삭제 때 cascade로 지워지지만 `LibraryEntry.likeCount`는 그대로라서 실제보다 크게 남음 (인기 정렬, 표시 개수에 영향)
  - 삭제 트랜잭션 안에서 그 유저의 좋아요를 노트별로 집계(`groupBy`)해서 `likeCount`를 감소시키기
  - 어긋남을 바로잡는 안전망으로 `likeCount = Like 개수` 재계산 스케줄러(`@nestjs/schedule`)도 검토
- [ ] 유저 검색: 랭킹에 없는 유저는 찾아서 팔로우할 방법이 없음 (닉네임 검색 API + 커뮤니티 화면 검색창)
- [ ] 노트 공유 버튼: 링크 복사(클립보드) 또는 모바일 Web Share API. 페이지별 OG 태그 작업과 함께 하면 효과가 큼
- [ ] 인기 책의 좋아요 수가 책 자체가 받은 좋아요로 오해될 수 있음
  - 지금 숫자는 최근 30일 동안 쓰인 공개 노트들의 좋아요 합 (`apps/api/src/community/community.service.ts`의 `getPopularBooks`)
  - 임시로 패널에 '최근 30일 공개 노트 기준' 안내와 스크린리더 라벨('공개 노트', '노트 좋아요')을 달아둠
  - 책 자체에 좋아요를 누르는 기능을 추가하고, 인기 책 목록에는 그 수를 보여주는 방식 검토 (순위 기준을 바꿀지도 함께 결정)

### 커뮤니티 로드맵 (코어 이후 단계)

- [ ] 소셜: 댓글(1단계 평면, 대댓글 없음, 본인/노트 주인 삭제), 알림(좋아요·댓글·팔로우, 웹소켓 없이 폴링), 알림 벨과 목록
  - DB: `Comment`, `Notification`(type, actor, entry, readAt). 좋아요·댓글·팔로우 서비스에서 알림 생성
- [ ] 안전: 신고 + 관리자 조치, 스포일러, 비속어 필터
  - DB/API: `User.role`(USER/ADMIN), `Report`(대상 종류/ID, 사유, 상태), 노트·댓글 `hiddenAt`, `LibraryEntry.isSpoiler`, 관리자 가드
  - 비속어: 서버 금칙어 검사, 걸리면 `PROFANITY_DETECTED` errorCode로 거절 (노트/댓글 생성·수정)
  - 웹: 신고 모달, 스포일러 접힘 카드, 최소 관리자 화면 `/admin/reports` (신고 메뉴에 shadcn `dropdown-menu` 사용 예정)
- [ ] 에디터: 글자 가림(스포일러) 마크 추가 (`apps/web/app/notes/[entryId]/write/_components/NoteEditor`, 서버 sanitize 허용 태그도 함께 갱신)
- [ ] 추천 탭 점수 정렬: 지금은 '선호 장르 또는 팔로잉' 필터 + 최신순. 점수 기반 정렬은 커서 페이지네이션과 함께 설계 필요
- [ ] 인기 탭 페이지 넘기는 중 좋아요 수가 바뀌면 중복/누락이 생길 수 있음 (최근 30일 `likeCount` 정렬, 1차 허용한 상태)
- [ ] 모바일에서 인기 책/유저 패널이 숨겨져 있음 (`xl` 이상에서만 표시)
- [ ] 인기 책/유저 집계가 요청마다 쿼리로 계산됨. 트래픽이 늘면 `@nestjs/schedule` 크론으로 집계 후 캐시 테이블 검토

## 뱃지

- [ ] 뱃지 판정을 이벤트 방식으로 전환 (`@nestjs/event-emitter`)
  - 현재는 서재·팔로우·좋아요·조회·저장 서비스가 `BadgesService.evaluateSafely`를 직접 await로 호출함 (판정 시간만큼 응답이 늦어지고, 4개 서비스가 뱃지 모듈에 의존)
  - 각 서비스는 `library.entry.created` 같은 이벤트만 발행하고, 뱃지 쪽 리스너가 받아 판정하도록 분리
  - 비동기로 돌리면 응답 직후 조회 시 새 뱃지가 아직 없을 수 있음. 뱃지 획득 알림(토스트)을 만들 때 함께 고려
  - 재시도·유실 방지가 필요해지면 작업 큐(BullMQ + Redis) 검토
- 보류 뱃지
  - [ ] 댓글부자: 댓글을 많이 남김. 댓글 기능 구현 후 추가
  - [ ] 첫 문장 킬러: 읽는 중인 책이 오래 멈춰 있음. 독서 상태 변경 이력(예: `statusChangedAt`)이 있어야 판정 가능
  - [ ] 인기 독서가: 인기 유저 순위 진입. 다른 유저의 팔로우로도 순위가 바뀌어 판정 시점을 잡기 어려움
  - [ ] 인생책: 별점 5점 다수. 호평가와 겹쳐서 함께 검토
  - [ ] 로판덕후/추리광/SF 탐험가: 특정 장르 등록 비중이 압도적. 장르 enum에 세부 장르가 없어 현재 분류로는 판정 불가
  - [ ] 장문가: 노트 평균 글자 수 상위권
  - [ ] 호평가: 높은 별점(4~5점) 위주로 많이 부여
  - [ ] 고전러버: 출간 20년 이상 된 책 비율이 높음. 책에 출간일 정보가 없음
  - [ ] 얼리어답터: 출간 1개월 이내 신간 등록 비율이 높음. 책에 출간일 정보가 없음

## 책 상세

- [ ] 진입 전에 이미 아는 책 정보로 먼저 그리고, 추가 정보만 로딩 처리 (스켈레톤 로딩 도입 때 같이)
  - 피드, 순위, 커뮤니티 패널, 노트 상세에서 책을 눌러 들어오면 제목·저자·표지·장르는 이미 있음
  - 그 정보로 헤더를 바로 그리고, 통계(평균 별점, 읽는 중, 다 읽음), 내 노트, 공개 노트 목록만 스켈레톤
  - 주소로 바로 들어오거나 새로고침하면 넘겨받은 정보가 없으므로 전체 로딩은 그대로 필요
  - 넘기는 방법 검토: 클라이언트 캐시(TanStack Query `initialData`/`placeholderData`) 또는 이동 직전 store에 책 요약 저장. 쿼리스트링은 주소가 지저분해지고 위조 가능해서 제외

## 프로필

- [ ] BookList에서 아이템 클릭 시 처리

## 테스트

- [ ] 웹 테스트 프레임워크 도입 (Vitest + Testing Library, E2E는 Playwright)
- [ ] 테스트를 turbo 파이프라인 및 GitHub Actions CI에 연결
- [ ] GitHub Actions CI 구성 (`.github/workflows` 없음): PR마다 lint, typecheck, test, build 실행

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

## 메타데이터/SEO

- [ ] 루트 metadata 교체: 지금 `title: 'Create Next App'` 그대로 (`apps/web/app/layout.tsx`). 서비스명, 설명, title 템플릿(`%s | 서비스명`) 설정
- [ ] 페이지별 metadata와 OG 태그: 책 상세·노트 상세 링크를 공유하면 미리보기가 안 나옴
  - 두 페이지 모두 client 컴포넌트라 `generateMetadata`를 쓰려면 page를 서버 컴포넌트로 감싸고 서버에서 데이터 조회하는 구조로 변경 필요
  - 비공개 노트는 메타데이터에 내용 노출 금지
- [ ] `not-found.tsx`, `error.tsx` 추가: 없는 주소나 런타임 에러 때 Next 기본 화면이 뜸. 기존 `StatusNotice` 스타일로 맞추기

## 디자인

- [ ] 전체 화면 디자인 통일: 모든 화면을 돌며 글꼴(sans/serif 사용처), 색, 간격, 분위기가 페이지마다 다른 부분을 맞추기
  - 먼저 화면별 현황을 캡처해 기준(타이포 스케일, 제목·본문 글꼴 규칙, 카드·여백 규칙)을 정하고 적용
  - '공통 컴포넌트화' 항목들과 겹치므로 함께 진행 검토

## 운영/어드민

- [ ] 헬스체크 엔드포인트 `GET /health` (DB ping 포함): 지금 `GET /`는 기본 `getHello`. Railway 헬스체크에 연결
- [ ] 에러 모니터링 도입 (Sentry 등): API·웹 런타임 에러 수집
- [ ] Vercel Analytics / Speed Insights 추가: CLAUDE.md의 Core Web Vitals 수집 목표가 아직 측정되지 않음
- [ ] API 문서화: `@nestjs/swagger`로 Swagger UI 제공 (운영 환경 노출 여부 결정 필요)
- [ ] 어드민 페이지: 고아 프로필 이미지 수동 정리 트리거 (`apps/api/src/upload/upload.service.ts`)
- [ ] 어드민 페이지: 만료된 이메일 인증 코드 수동 정리 트리거 (`apps/api/src/auth/email-verification.service.ts`)

- [ ] 비로그인 전환 시 로그인 시에만 보여줘야 할 다이얼로그 닫기
- [ ] 계정 연동(이메일 계정 + 소셜 등)을 도입할지 고민 필요
