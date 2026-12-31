# TODO

## 인증 (Auth)

- [ ] httpOnly 쿠키 기반 토큰 관리로 전환 🚨
  - access token을 httpOnly 쿠키로 발급 (`apps/api/src/auth/auth.service.ts`)
  - refresh token 발급/로테이션 추가
  - `apps/api/src/auth/guards/jwt-auth.guard.ts`에서 쿠키 기반 토큰 파싱으로 변경
  - `apps/web/store/authStore.ts`는 user 상태만 남기고 토큰은 store에서 제거 (XSS 방지)
  - `apps/web/lib/api-request.ts`: `credentials: 'include'` 기본값화, 수동 Authorization 헤더 첨부 제거
  - 로그아웃 API(`POST /auth/logout`) 추가: 쿠키 삭제 + refresh token 폐기. 지금 로그아웃은 클라이언트 상태만 지움
  - 비밀번호를 재설정·변경하면 기존 refresh token을 모두 폐기: 지금은 이미 로그인된 다른 기기가 토큰 만료(7일)까지 유지됨
  - 소셜 로그인 콜백이 토큰을 주소(`/auth/callback?token=`)로 넘기지 않게 변경: 쿠키를 심고 리다이렉트 (`apps/api/src/auth/auth.controller.ts`의 `handleSocialCallback`)
  - CSRF 방어 추가: 쿠키는 브라우저가 자동으로 보내므로 `SameSite` 설정과 요청 출처(Origin) 검증 등 필요
  - 도메인 구조('배포')를 먼저 정해야 쿠키의 `Domain`, `SameSite` 값을 정할 수 있음
- [ ] 소셜 로그인에 `state` 검증 추가: 지금은 네이버·카카오·구글 모두 `state`를 쓰지 않아, 공격자가 자기 계정으로 로그인되게 유도할 수 있음 (`apps/api/src/auth/strategies`) 🚨
  - 쿠키 전환과 같은 코드를 고치므로 함께 진행
- [ ] 인증 이메일 발신 도메인 실제 값으로 교체: 환경변수 `API_EMAIL_FROM`, `messageId`에 고정된 `@forest-of-books` (`apps/api/src/auth/email-verification.service.ts`) 🚨

## 독서 기록

- [ ] 연간 독서 목표: "올해 N권 읽기" 목표를 정하고 완독할 때마다 진행률 표시 (예: 프로필에 12/24권 · 50% 진행 바)
  - 올해 완독 수는 완독일(`finishedAt`) 기준으로 센다
  - DB: `ReadingGoal(userId, year, targetCount)`. 목표 설정 화면, 진행 표시, 달성 뱃지 검토
- [ ] 독서 노트에서 열린 책을 책장에서 찾기 쉽게 하기 (`LibraryShelf.tsx`)
  - 프로필에서 책을 눌러 `/notes?item=`으로 들어오면, 그 책이 책장에서 보이는 위치로 스크롤 조정
  - 상세 패널(`BookDetailAside`)에 열려 있는 책을 책장에서 강조 표시. 스크린리더도 알 수 있게 `aria-current` 등 함께 적용

## 커뮤니티

- [ ] 전역 검색: 검색어 하나로 유저(닉네임), 책(제목), 포스트(공개 노트의 제목·본문)를 함께 찾기. 지금은 랭킹에 없는 유저를 찾아서 팔로우할 방법도 없음
  - 화면: `/search?q=` 페이지에 전체/유저/책/포스트 탭. 진입은 사이드바 메뉴와 모바일 헤더의 돋보기
  - API: `GET /search/users`, `/search/books`, `/search/posts`로 분리. 부분 일치, 1자부터, 비로그인 허용. 유저·책은 앞부분 일치 먼저 최대 20개, 포스트는 최신순 커서 페이지네이션
  - 본문은 HTML로 저장돼 그대로 검색하면 태그 이름이 걸리고, 서식이 섞인 단어는 못 찾음. 평문 컬럼 `LibraryEntry.noteText`를 추가해 저장할 때 함께 채우고 기존 노트는 마이그레이션에서 변환
  - 비공개 서재에만 있는 책이나 직접 입력한 책의 제목이 노출되지 않도록 ISBN이 있거나 공개 노트가 있는 책만 검색
  - 검색어의 `%`, `_`는 일반 문자로 처리(이스케이프)
  - 노트가 많아지면 인덱스 필요 (로컬 측정: 1,000자 노트 2만 개에서 본문 검색 약 0.6초). `pg_trgm`은 두 글자 한글 검색어에 효과가 없어 PGroonga 등 검토
- [ ] 인기 책 순위 기준을 노트 수와 평균 별점으로 변경: 지금 보여주는 좋아요 수는 책 자체가 받은 좋아요로 오해될 수 있음
  - 현재: 최근 30일 동안 처음 공개된 노트들의 좋아요 합 순 (`apps/api/src/community/rankings/rankings.service.ts`의 `getPopularBooks`)
  - 변경: 공개 노트가 많은 순, 노트 수가 같으면 평균 별점이 높은 순. 집계 기간(최근 30일)은 유지
  - 평균은 별점이 있는 노트로만 계산하고, 별점이 하나도 없는 책은 같은 노트 수에서 맨 뒤로 보내기 (PostgreSQL은 내림차순 정렬에서 NULL을 맨 앞에 둠)
  - API: 응답의 `likeCount`를 `averageRating`으로 교체 (`ranking-response.dto.ts`), 테스트 수정
  - 웹: 목록에 좋아요 대신 평균 별점 표시 (`PopularBookList.tsx`, `rankings/books/page.tsx`), 순위 설명 문구 수정 (`(community)/layout.tsx`)

- [ ] 피드에서 추천 탭 빼기: 최신(기본), 인기, 팔로잉 세 개로 배포 🚨
  - 이유: 지금 추천 탭은 최신 글을 선호 장르·팔로잉으로 거른 목록이라 최신 탭과 비슷하고, 기본 탭이라 노트가 적은 초기에는 최신 글이 있어도 첫 화면이 비어 보일 수 있음
  - 웹: `FEED_TAB_OPTIONS`와 빈 피드 문구에서 제거하고 `DEFAULT_FEED_TAB`을 `latest`로 변경 (`apps/web/lib/constants/feed.ts`)
  - API: `FEED_TABS`와 `feed.service.ts`의 `recommended` 조건, `hasTaste` 제거. 탭 없이 요청할 때의 기본값도 확인
- [ ] 프로필에 등록한 책을 모두 보여주기: 지금은 기록이 비공개면 책 자체가 남에게 보이는 프로필에서 빠짐 🚨
  - 공개 전환 문구는 '이 기록을 공개할까요?'라서, 책까지 숨겨진다는 것을 알기 어려움
  - 바꿀 기준: 책과 읽기 상태는 항상 보이고, 별점·노트는 공개했을 때만 보임
  - API: `library.service.ts`의 유저 서재 조회에서 `isPublic` 조건 제거, 책 상세로 이동할 수 있게 응답에 `bookId` 추가. 별점·노트가 응답에 섞이지 않는지 테스트로 확인. DB 변경은 필요 없음
  - 웹: 남의 프로필에서 책을 누르면 공개 노트가 있을 때는 포스트로, 없을 때는 책 상세로 이동 (`BookList.tsx`)
  - 웹: 공개 노트가 있는 책을 목록에서 구분해 보여줄지, 어떤 모양으로 할지 결정 (`BookShelf.tsx`). 지금은 공개 여부와 읽기 상태를 목록에 표시하지 않음
  - 안내: 책 등록 화면에 '등록한 책과 읽기 상태는 프로필에 보여요. 별점과 노트는 공개할 때만 보여요.' 문구 추가
  - 이미 비공개로 등록한 책도 보이게 되므로 배포 전에 진행
- [ ] 책마다 프로필에서 숨기기: 위 작업 이후 추가. 기본값은 공개이고, 숨긴 책은 본인에게만 보임
  - DB: `LibraryEntry`에 숨김 여부 컬럼 추가 (노트 공개 여부 `isPublic`과 별개)
  - 노트를 공개한 책을 숨기면 노트도 함께 숨길지 결정 필요

### 커뮤니티 로드맵 (코어 이후 단계)

- [ ] 소셜: 댓글(1단계 평면, 대댓글 없음, 본인/노트 주인 삭제), 알림(좋아요·댓글·팔로우, 웹소켓 없이 폴링), 알림 벨과 목록
  - DB: `Comment`, `Notification`(type, actor, entry, readAt). 좋아요·댓글·팔로우 서비스에서 알림 생성
- [ ] 안전: 신고 + 관리자 조치, 스포일러, 비속어 필터
  - DB/API: `User.role`(USER/ADMIN), `Report`(대상 종류/ID, 사유, 상태), 노트·댓글 `hiddenAt`, `LibraryEntry.isSpoiler`, 관리자 가드
  - 비속어: 서버 금칙어 검사, 걸리면 `PROFANITY_DETECTED` errorCode로 거절 (노트/댓글 생성·수정)
  - 웹: 신고 모달, 스포일러 접힘 카드, 최소 관리자 화면 `/admin/reports` (신고 메뉴에 shadcn `dropdown-menu` 추가해서 사용)
- [ ] 에디터: 글자 가림(스포일러) 마크 추가 (`apps/web/app/notes/[entryId]/write/_components/NoteEditor`, 서버 sanitize 허용 태그도 함께 갱신)
- [ ] 추천 탭 다시 추가: 노트가 충분히 쌓이면 점수 기반 정렬로 제공. 배포 전에 빼는 추천 탭은 '선호 장르 또는 팔로잉' 필터 + 최신순이었음. 점수 정렬은 커서 페이지네이션과 함께 설계 필요
- [ ] 인기 탭 페이지 넘기는 중 좋아요 수가 바뀌면 중복/누락이 생길 수 있음 (최근 30일 `likeCount` 정렬, 1차 허용한 상태)
- [ ] 조회 기록(`EntryView`)이 지워지지 않고 계속 쌓임: 같은 날 중복 조회 판정에만 쓰이므로 이틀 이상 지난 기록을 매일 정리 (`apps/api/src/community/posts/posts.service.ts`의 `recordView`)
  - Cloud Run에서는 `@Cron` 실행이 보장되지 않으므로 Cloud Scheduler 전환 작업('배포')과 함께 진행
- [ ] 인기 책/유저 집계가 요청마다 쿼리로 계산됨. 트래픽이 늘면 `@nestjs/schedule` 크론으로 집계 후 캐시 테이블 검토
- [ ] 초기 활성화용 봇 계정: 실사용자가 적어도 피드가 비어 보이지 않도록 봇 계정이 주기적으로 책을 등록하고 공개 노트를 올리게 자동화
  - DB: `User.isBot`(또는 `role`). 카드에 눈에 띄는 '봇' 표시는 하지 않되, 프로필 소개에 '책의 숲 운영팀 큐레이션 계정' 정도로 밝혀두기 (들켰을 때 신뢰 하락 방지)
  - 생성: 카카오 책 검색으로 책 선정 → Claude API로 한줄평·노트 작성 → 서비스 로직으로 등록. Cloud Scheduler로 하루 N건 실행
  - 범위: 노트 게시만. 실사용자에게 좋아요·팔로우·댓글 등 상호작용은 하지 않기 (댓글은 사용자 노트를 외부 LLM으로 보내야 해서 개인정보 처리방침 문제도 있음)
  - 뱃지·인기 순위·추천 집계에서는 봇 제외 (실사용자 순위 진입 기회와 실사용 지표 보호)
  - AI 기본법(2026.1 시행)의 생성형 AI 결과물 표시 의무가 개인 비상업 서비스에도 적용되는지 확인. 수익화하면 표시광고법상 기만 광고 여부도 재검토

## 뱃지

- [ ] 뱃지 판정을 이벤트 방식으로 전환 (`@nestjs/event-emitter`)
  - 현재는 서재·팔로우·좋아요·조회·저장 서비스가 `BadgesService.evaluateSafely`를 직접 await로 호출함 (판정 시간만큼 응답이 늦어지고, 4개 서비스가 뱃지 모듈에 의존)
  - 각 서비스는 `library.entry.created` 같은 이벤트만 발행하고, 뱃지 쪽 리스너가 받아 판정하도록 분리
  - 비동기로 돌리면 응답 직후 조회 시 새 뱃지가 아직 없을 수 있음. 뱃지 획득 알림(토스트)을 만들 때 함께 고려
  - 재시도·유실 방지가 필요해지면 작업 큐(BullMQ + Redis) 검토
- 보류 뱃지
  - [ ] 댓글부자: 댓글을 많이 남김. 댓글 기능 구현 후 추가
  - [ ] 인기 독서가: 인기 유저 순위 진입. 다른 유저의 팔로우로도 순위가 바뀌어 판정 시점을 잡기 어려움
  - [ ] 인생책: 별점 5점 다수. 호평가와 겹쳐서 함께 검토
  - [ ] 로판덕후/추리광/SF 탐험가: 특정 장르 등록 비중이 압도적. 장르 enum에 세부 장르가 없어 현재 분류로는 판정 불가
  - [ ] 장문가: 노트 평균 글자 수 상위권
  - [ ] 호평가: 높은 별점(4~5점) 위주로 많이 부여
  - [ ] 얼리어답터: 출간 30일 이내에 서재에 담은 책이 5권 이상 (`entry.createdAt - book.publishedAt <= 30일`, 출간일 없는 책은 제외). 출간일은 저장하고 있어 바로 진행 가능

## 테스트

- [ ] 나머지 요청 DTO에 검증 테스트 추가: 지금은 `create-library-entry.dto.spec.ts`, `update-user-profile.dto.spec.ts`만 있음
  - 인증: 가입, 소셜 가입, 닉네임 중복 확인, 로그인, 비밀번호 재설정, 인증 코드 발송·확인 (`apps/api/src/auth/dto`)
  - 유저·서재·뱃지: 비밀번호 변경, 회원 탈퇴, 서재 기록 수정, 대표 뱃지 선택
  - 목록 조회: 커서 페이지네이션, 팔로우 목록, 피드, 랭킹, 책 검색
- [ ] 웹 테스트 프레임워크 도입 (Vitest + Testing Library, E2E는 Playwright)
- [ ] Cloud Run/Vercel CD 도입 시 main 룰셋에 PR 필수 + `ci` status check 필수 추가

## 공통 컴포넌트화

- [ ] 폼 필드: 라벨 + 힌트 + 에러 메시지 (`settings/password`, `settings/delete-account`, `signup`, `notes/add` 수동 등록)
- [ ] 알림/확인 모달 호출 중복 (`settings/delete-account`, `settings/password`, `notes/add`, `notes/[entryId]/write`, `notes` 패널, `signup`)
  - 자주 쓰는 알림은 `useCommonDialog`로 모아둠. 화면마다 `Modal`을 직접 조립하는 나머지를 정리

## 배포

- [ ] 도메인 구입과 구조 결정: 웹 `example.com`, API `api.example.com`처럼 같은 도메인 아래에 두기 🚨
  - `*.vercel.app`과 `*.run.app`은 서로 다른 사이트라, Safari처럼 서드파티 쿠키를 막는 브라우저에서 로그인 쿠키가 동작하지 않음
  - httpOnly 쿠키 전환, 이메일 발신 도메인, 소셜 로그인 콜백 주소가 모두 이 결정에 달려 있어 가장 먼저 진행
- [ ] Cloud Run API 배포 준비 🚨
  - 모노레포용 Dockerfile 작성 (`packages/db` 빌드와 Prisma client 생성 포함)
  - 포트: Cloud Run은 `PORT`를 주입하지만 API는 `API_PORT`만 읽으므로 맞추기 (`apps/api/src/main.ts`)
  - 환경변수와 시크릿 등록 (`NODE_ENV=production`, `API_FRONTEND_URL`, `API_JWT_SECRET` 등 `apps/api/.env.example` 기준)
  - 운영 DB를 개발 DB와 분리하고 `db:migrate:deploy`로 마이그레이션 적용
  - 네이버·카카오·구글 개발자 콘솔에 운영 콜백 주소 등록, 공개 서비스에 필요한 검수 여부 확인
- [ ] Cloud Run 배포 시 헬스체크 probe 등록: startup probe에 `GET /health` 연결 🚨
  - liveness probe는 `/health`(DB 확인 포함)에 연결하지 않기: DB 장애 때 정상 컨테이너까지 재시작되는 문제. 필요하면 DB를 확인하지 않는 경로를 따로 둠
- [ ] Vercel 웹 배포: 프로젝트 생성, 모노레포 Root Directory `apps/web`, 환경변수(`NEXT_PUBLIC_BASE_URL`, API 주소 등) 설정 🚨
  - 배포 후 대시보드에서 Analytics, Speed Insights 각각 Enable (코드는 추가 완료)
  - Hobby 플랜은 비상업 용도만 허용: 수익화 계획이 생기면 Pro 업그레이드 또는 Cloudflare(OpenNext) 이전

- [ ] 매일 도는 정리 작업을 Cloud Scheduler로 전환: Cloud Run은 요청이 없으면 인스턴스가 꺼져 `@Cron` 실행이 보장되지 않음. 개인정보 처리방침에 하루 한 번 삭제한다고 적혀 있어 배포 전에 필요 🚨
  - 대상: 만료된 이메일 인증 코드 정리(`email-verification.service.ts`), 고아 프로필 이미지 정리(`upload.service.ts`)

## 운영/어드민

- [ ] 개인정보 처리방침의 빈 값 채우기: `apps/web/app/privacy/constants.ts`에서 `null`인 값은 화면에 '배포 전 입력 필요'로 보임 🚨
  - 시행일, 보호책임자 이름, 문의 이메일, 메일 발송 업체 정보, Supabase와 Google Cloud 서버 국가
  - 접속 기록 보유 기간(Google Cloud 30일, Vercel 1시간)이 실제 설정과 맞는지 확인
  - 쿠키 전환, 추천 탭 제거, 조회 기록 정리를 진행하면 처리방침 내용도 함께 수정
- [ ] 에러 모니터링 도입 (Sentry 등): API·웹 런타임 에러 수집
- [ ] API 문서화: `@nestjs/swagger`로 Swagger UI 제공 (운영 환경 노출 여부 결정 필요)
  - `helmet` 기본 CSP가 Swagger UI의 인라인 스크립트·스타일을 막으므로 Swagger 경로만 CSP 완화 필요
- [ ] 어드민 페이지: 잘못 등록된 책 정보 수정
- [ ] 어드민 페이지: 고아 프로필 이미지 수동 정리 트리거 (`apps/api/src/upload/upload.service.ts`)
- [ ] 어드민 페이지: 만료된 이메일 인증 코드 수동 정리 트리거 (`apps/api/src/auth/email-verification.service.ts`)

- [ ] 계정 연동(이메일 계정 + 소셜 등)을 도입할지 고민 필요
